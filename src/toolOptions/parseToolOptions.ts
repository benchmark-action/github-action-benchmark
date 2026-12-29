import * as YAML from 'yaml';
import type { ToolType } from '../config';
import { describeYamlValue } from './describeYamlValue';
import { isPlainMapping } from './isPlainMapping';
import { OptionSpec, RawOptionValue, TOOL_OPTIONS_SCHEMA, ToolOptionsSchema } from './toolOptionsSchema';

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
export function parseToolOptions(input: string, tool: ToolType): Map<string, RawOptionValue> {
    const given = new Map<string, RawOptionValue>();
    if (!input.trim()) {
        return given;
    }

    let parsed: unknown;
    try {
        // Pin the core schema so a '%YAML 1.1' directive cannot turn yes/no/on/off into booleans
        parsed = YAML.parse(input, { schema: 'core' });
    } catch (err) {
        throw new Error(`'tool-options' input is not valid YAML: ${err instanceof Error ? err.message : err}`);
    }
    if (parsed === null || parsed === undefined) {
        return given;
    }
    if (!isPlainMapping(parsed)) {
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
        const schemas: ToolOptionsSchema = TOOL_OPTIONS_SCHEMA;
        const schema = schemas[tool];
        if (schema === undefined) {
            throw new Error(`'tool-options.${tool}' given but tool ${tool} has no options`);
        }
        if (block === null || block === undefined) {
            continue;
        }
        if (!isPlainMapping(block)) {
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
