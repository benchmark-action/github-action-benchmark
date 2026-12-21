import * as core from '@actions/core';
import { promises as fs } from 'fs';
import * as os from 'os';
import * as path from 'path';
import * as YAML from 'yaml';

export type ToolType = typeof VALID_TOOLS[number];
export interface Config {
    name: string;
    tool: ToolType;
    outputFilePath: string;
    ghPagesBranch: string;
    ghRepository: string | undefined;
    benchmarkDataDirPath: string;
    githubToken: string | undefined;
    autoPush: boolean;
    skipFetchGhPages: boolean;
    commentAlways: boolean;
    summaryAlways: boolean;
    saveDataFile: boolean;
    commentOnAlert: boolean;
    alertThreshold: number;
    failOnAlert: boolean;
    failThreshold: number;
    alertCommentCcUsers: string[];
    externalDataJsonPath: string | undefined;
    maxItemsInChart: number | null;
    ref: string | undefined;
    toolOptions: ToolOptions;
}

export const VALID_TOOLS = [
    'cargo',
    'go',
    'benchmarkjs',
    'benchmarkluau',
    'pytest',
    'googlecpp',
    'catch2',
    'julia',
    'jmh',
    'benchmarkdotnet',
    'customBiggerIsBetter',
    'customSmallerIsBetter',
] as const;
const RE_UINT = /^\d+$/;

interface BooleanOptionSpec {
    readonly type: 'boolean';
    readonly default: boolean;
}
interface EnumOptionSpec {
    readonly type: 'enum';
    readonly values: readonly string[];
    readonly default: string;
}
type OptionSpec = BooleanOptionSpec | EnumOptionSpec;
type ToolOptionsSchema = Partial<Record<ToolType, Readonly<Record<string, OptionSpec>>>>;

function defineToolOptionsSchema<S extends ToolOptionsSchema>(schema: S): S {
    return schema;
}

// The single source of truth for the 'tool-options' input: tool name -> option name -> type and default.
// Option names are kebab-case in the input and camelCase in Config.toolOptions.
export const TOOL_OPTIONS_SCHEMA = defineToolOptionsSchema({
    go: {
        'force-package-suffix': { type: 'boolean', default: false },
    },
    benchmarkdotnet: {
        // BenchmarkDotNet's JSON output is always in nanoseconds; results are converted to this unit
        'time-unit': { type: 'enum', values: ['ns', 'us', 'ms', 's'], default: 'ns' },
    },
    pytest: {
        // Store the commit and time recorded in pytest-benchmark's output instead of the triggering commit
        'use-commit-info': { type: 'boolean', default: false },
    },
} as const);

type CamelCase<S extends string> = S extends `${infer H}-${infer T}` ? `${H}${Capitalize<CamelCase<T>>}` : S;
type OptionValue<S> = S extends { readonly type: 'boolean' }
    ? boolean
    : S extends { readonly type: 'enum'; readonly values: ReadonlyArray<infer V> }
    ? V
    : never;
type Schema = typeof TOOL_OPTIONS_SCHEMA;
export type ToolOptions = {
    [T in keyof Schema]: { [K in keyof Schema[T] as CamelCase<K & string>]: OptionValue<Schema[T][K]> };
};

export const BENCHMARKDOTNET_TIME_UNITS = TOOL_OPTIONS_SCHEMA.benchmarkdotnet['time-unit'].values;
export type BenchmarkDotnetTimeUnit = ToolOptions['benchmarkdotnet']['timeUnit'];

type RawOptionValue = boolean | string;

function camelCase(name: string): string {
    return name.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
}

function toolOptionsSchemaFor(tool: string): Readonly<Record<string, OptionSpec>> | undefined {
    const schema: ToolOptionsSchema = TOOL_OPTIONS_SCHEMA;
    return (VALID_TOOLS as ReadonlyArray<string>).includes(tool) ? schema[tool as ToolType] : undefined;
}

function describeYamlValue(value: unknown): string {
    if (value === null) {
        return 'null';
    }
    if (Array.isArray(value)) {
        return 'a list';
    }
    if (value instanceof Set) {
        return 'a set';
    }
    if (typeof value === 'object') {
        return 'a mapping';
    }
    return `${typeof value} ${JSON.stringify(value)}`;
}

// Only plain objects. YAML tags like !!set or !!omap produce a Set or a Map, which have no own entries
function isMapping(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && Object.getPrototypeOf(value) === Object.prototype;
}

function validateOptionValue(tool: ToolType, key: string, spec: OptionSpec, value: unknown): RawOptionValue {
    const where = `tool-options.${tool}.${key}`;
    switch (spec.type) {
        case 'boolean':
            if (typeof value !== 'boolean') {
                throw new Error(`'${where}' must be true or false but got ${describeYamlValue(value)}`);
            }
            return value;
        case 'enum':
            if (typeof value !== 'string' || !spec.values.includes(value)) {
                const allowed = spec.values.map((v) => `'${v}'`).join(', ');
                throw new Error(`'${where}' must be one of ${allowed} but got ${describeYamlValue(value)}`);
            }
            return value;
    }
}

// Parses the 'tool-options' input and returns only the options given explicitly for the current tool,
// keyed by their kebab-case name. Defaults are applied by buildToolOptions().
export function parseToolOptionsInput(input: string, tool: ToolType): Map<string, RawOptionValue> {
    const given = new Map<string, RawOptionValue>();
    if (!input.trim()) {
        return given;
    }

    let parsed: unknown;
    try {
        parsed = YAML.parse(input);
    } catch (err) {
        throw new Error(`'tool-options' input is not valid YAML: ${err instanceof Error ? err.message : err}`);
    }
    if (parsed === null || parsed === undefined) {
        return given;
    }
    if (!isMapping(parsed)) {
        throw new Error(
            `'tool-options' input must be a YAML mapping with the options nested under the tool name (e.g. '${tool}:') but got ${describeYamlValue(
                parsed,
            )}`,
        );
    }

    for (const [blockName, block] of Object.entries(parsed)) {
        if (blockName !== tool) {
            throw new Error(
                `'tool-options.${blockName}' given but tool is ${tool}. Only options for the current tool are allowed`,
            );
        }
        const schema = toolOptionsSchemaFor(tool);
        if (schema === undefined) {
            throw new Error(`'tool-options.${tool}' given but tool ${tool} has no options`);
        }
        if (block === null || block === undefined) {
            continue;
        }
        if (!isMapping(block)) {
            throw new Error(
                `'tool-options.${tool}' must be a mapping of option names to values but got ${describeYamlValue(
                    block,
                )}`,
            );
        }
        for (const [key, value] of Object.entries(block)) {
            // Own keys only, so names like 'constructor' are not found on the prototype
            const spec = Object.hasOwn(schema, key) ? schema[key] : undefined;
            if (spec === undefined) {
                const allowed = Object.keys(schema).join(', ');
                throw new Error(
                    `Unknown option 'tool-options.${tool}.${key}'. Allowed options for ${tool}: ${allowed}`,
                );
            }
            given.set(key, validateOptionValue(tool, key, spec, value));
        }
    }

    return given;
}

// Every tool's options with defaults applied, overridden by the options given for the current tool.
export function buildToolOptions(tool: ToolType, given: ReadonlyMap<string, RawOptionValue>): ToolOptions {
    const schemas: ToolOptionsSchema = TOOL_OPTIONS_SCHEMA;
    const options: Record<string, Record<string, RawOptionValue>> = {};
    for (const [schemaTool, schema] of Object.entries(schemas)) {
        const values: Record<string, RawOptionValue> = {};
        for (const [key, spec] of Object.entries(schema ?? {})) {
            const value = schemaTool === tool ? given.get(key) : undefined;
            values[camelCase(key)] = value ?? spec.default;
        }
        options[schemaTool] = values;
    }
    return options as ToolOptions;
}

// 'go-force-package-suffix' is a deprecated alias of 'tool-options.go.force-package-suffix'
function applyGoForcePackageSuffixAlias(tool: ToolType, given: Map<string, RawOptionValue>) {
    if (!core.getInput('go-force-package-suffix')) {
        return;
    }
    const aliasValue = getBoolInput('go-force-package-suffix');
    if (tool !== 'go') {
        return;
    }
    const optionValue = given.get('force-package-suffix');
    if (optionValue !== undefined && optionValue !== aliasValue) {
        throw new Error(
            `'go-force-package-suffix' input (${aliasValue}) and 'tool-options.go.force-package-suffix' (${optionValue}) disagree. 'go-force-package-suffix' is deprecated: remove it and keep 'tool-options.go.force-package-suffix'`,
        );
    }
    given.set('force-package-suffix', aliasValue);
}

function validateToolType(tool: string): asserts tool is ToolType {
    if ((VALID_TOOLS as ReadonlyArray<string>).includes(tool)) {
        return;
    }
    throw new Error(`Invalid value '${tool}' for 'tool' input. It must be one of ${VALID_TOOLS}`);
}

function resolvePath(p: string): string {
    if (p.startsWith('~')) {
        const home = os.homedir();
        if (!home) {
            throw new Error(`Cannot resolve '~' in ${p}`);
        }
        p = path.join(home, p.slice(1));
    }
    return path.resolve(p);
}

async function resolveFilePath(p: string): Promise<string> {
    p = resolvePath(p);

    let s;
    try {
        s = await fs.stat(p);
    } catch (e) {
        throw new Error(`Cannot stat '${p}': ${e}`);
    }

    if (!s.isFile()) {
        throw new Error(`Specified path '${p}' is not a file`);
    }

    return p;
}

async function validateOutputFilePath(filePath: string): Promise<string> {
    try {
        return await resolveFilePath(filePath);
    } catch (err) {
        throw new Error(`Invalid value for 'output-file-path' input: ${err}`);
    }
}

function validateGhPagesBranch(branch: string) {
    if (branch) {
        return;
    }
    throw new Error(`Branch value must not be empty for 'gh-pages-branch' input`);
}

function validateBenchmarkDataDirPath(dirPath: string): string {
    try {
        return resolvePath(dirPath);
    } catch (e) {
        throw new Error(`Invalid value for 'benchmark-data-dir-path': ${e}`);
    }
}

function validateName(name: string) {
    if (name) {
        return;
    }
    throw new Error('Name must not be empty');
}

function validateGitHubToken(inputName: string, githubToken: string | undefined, todo: string) {
    if (!githubToken) {
        throw new Error(`'${inputName}' is enabled but 'github-token' is not set. Please give API token ${todo}`);
    }
}

function getBoolInput(name: string): boolean {
    const input = core.getInput(name);
    if (!input) {
        return false;
    }
    if (input !== 'true' && input !== 'false') {
        throw new Error(`'${name}' input must be boolean value 'true' or 'false' but got '${input}'`);
    }
    return input === 'true';
}

function getPercentageInput(name: string): number | null {
    const input = core.getInput(name);
    if (!input) {
        return null;
    }
    if (!input.endsWith('%')) {
        throw new Error(`'${name}' input must ends with '%' for percentage value (e.g. '200%')`);
    }

    const percentage = parseFloat(input.slice(0, -1)); // Omit '%' at last
    if (isNaN(percentage)) {
        throw new Error(`Specified value '${input.slice(0, -1)}' in '${name}' input cannot be parsed as float number`);
    }

    return percentage / 100;
}

function getCommaSeparatedInput(name: string): string[] {
    const input = core.getInput(name);
    if (!input) {
        return [];
    }
    return input.split(',').map((s) => s.trim());
}

function validateAlertCommentCcUsers(users: string[]) {
    for (const u of users) {
        if (!u.startsWith('@')) {
            throw new Error(`User name in 'alert-comment-cc-users' input must start with '@' but got '${u}'`);
        }
    }
}

async function isDir(path: string) {
    try {
        const s = await fs.stat(path);
        return s.isDirectory();
    } catch (_) {
        return false;
    }
}

async function validateExternalDataJsonPath(path: string | undefined, autoPush: boolean): Promise<string | undefined> {
    if (!path) {
        return Promise.resolve(undefined);
    }
    if (autoPush) {
        throw new Error(
            'auto-push must be false when external-data-json-path is set since this action reads/writes the given JSON file and never pushes to remote',
        );
    }
    try {
        const p = resolvePath(path);
        if (await isDir(p)) {
            throw new Error(`Specified path '${p}' must be file but it is actually directory`);
        }
        return p;
    } catch (err) {
        throw new Error(`Invalid value for 'external-data-json-path' input: ${err}`);
    }
}

function getUintInput(name: string): number | null {
    const input = core.getInput(name);
    if (!input) {
        return null;
    }
    if (!RE_UINT.test(input)) {
        throw new Error(`'${name}' input must be unsigned integer but got '${input}'`);
    }
    const i = parseInt(input, 10);
    if (isNaN(i)) {
        throw new Error(`Unsigned integer value '${input}' in '${name}' input was parsed as NaN`);
    }
    return i;
}

function validateMaxItemsInChart(max: number | null) {
    if (max !== null && max <= 0) {
        throw new Error(`'max-items-in-chart' input value must be one or more but got ${max}`);
    }
}

function validateAlertThreshold(alertThreshold: number | null, failThreshold: number | null): asserts alertThreshold {
    if (alertThreshold === null) {
        throw new Error("'alert-threshold' input must not be empty");
    }
    if (failThreshold && alertThreshold > failThreshold) {
        throw new Error(
            `'alert-threshold' value must be smaller than 'fail-threshold' value but got ${alertThreshold} > ${failThreshold}`,
        );
    }
}

export async function configFromJobInput(): Promise<Config> {
    const tool: string = core.getInput('tool');
    let outputFilePath: string = core.getInput('output-file-path');
    const ghPagesBranch: string = core.getInput('gh-pages-branch');
    const ghRepository: string = core.getInput('gh-repository');
    let benchmarkDataDirPath: string = core.getInput('benchmark-data-dir-path');
    const name: string = core.getInput('name');
    const githubToken: string | undefined = core.getInput('github-token') || undefined;
    const ref: string | undefined = core.getInput('ref') || undefined;
    const autoPush = getBoolInput('auto-push');
    const skipFetchGhPages = getBoolInput('skip-fetch-gh-pages');
    const commentAlways = getBoolInput('comment-always');
    const summaryAlways = getBoolInput('summary-always');
    const saveDataFile = getBoolInput('save-data-file');
    const commentOnAlert = getBoolInput('comment-on-alert');
    const alertThreshold = getPercentageInput('alert-threshold');
    const failOnAlert = getBoolInput('fail-on-alert');
    const alertCommentCcUsers = getCommaSeparatedInput('alert-comment-cc-users');
    let externalDataJsonPath: undefined | string = core.getInput('external-data-json-path');
    const maxItemsInChart = getUintInput('max-items-in-chart');
    let failThreshold = getPercentageInput('fail-threshold');

    validateToolType(tool);
    const givenToolOptions = parseToolOptionsInput(core.getInput('tool-options') ?? '', tool);
    applyGoForcePackageSuffixAlias(tool, givenToolOptions);
    const toolOptions = buildToolOptions(tool, givenToolOptions);
    outputFilePath = await validateOutputFilePath(outputFilePath);
    validateGhPagesBranch(ghPagesBranch);
    benchmarkDataDirPath = validateBenchmarkDataDirPath(benchmarkDataDirPath);
    validateName(name);
    if (autoPush) {
        validateGitHubToken('auto-push', githubToken, 'to push GitHub pages branch to remote');
    }
    if (commentAlways) {
        validateGitHubToken('comment-always', githubToken, 'to send commit comment');
    }
    if (commentOnAlert) {
        validateGitHubToken('comment-on-alert', githubToken, 'to send commit comment on alert');
    }
    if (ghRepository) {
        validateGitHubToken('gh-repository', githubToken, 'to clone the repository');
    }
    validateAlertThreshold(alertThreshold, failThreshold);
    validateAlertCommentCcUsers(alertCommentCcUsers);
    externalDataJsonPath = await validateExternalDataJsonPath(externalDataJsonPath, autoPush);
    validateMaxItemsInChart(maxItemsInChart);
    if (failThreshold === null) {
        failThreshold = alertThreshold;
    }

    return {
        name,
        tool,
        outputFilePath,
        ghPagesBranch,
        ghRepository,
        benchmarkDataDirPath,
        githubToken,
        autoPush,
        skipFetchGhPages,
        commentAlways,
        summaryAlways,
        saveDataFile,
        commentOnAlert,
        alertThreshold,
        failOnAlert,
        alertCommentCcUsers,
        externalDataJsonPath,
        maxItemsInChart,
        failThreshold,
        ref,
        toolOptions,
    };
}
