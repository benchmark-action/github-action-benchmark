import { strict as A } from 'assert';
import * as path from 'path';
import * as os from 'os';
import { configFromJobInput, VALID_TOOLS } from '../src/config';

type Inputs = { [name: string]: string };

const inputs: Inputs = {};
function mockInputs(newInputs: Inputs) {
    for (const name of Object.getOwnPropertyNames(inputs)) {
        delete inputs[name];
    }
    Object.assign(inputs, newInputs);
}

jest.mock('@actions/core', () => ({
    getInput: (name: string) => inputs[name],
}));

describe('configFromJobInput()', function () {
    const cwd = process.cwd();

    beforeAll(function () {
        process.chdir(path.join(__dirname, 'data', 'config'));
    });

    afterAll(function () {
        jest.unmock('@actions/core');
        process.chdir(cwd);
    });

    const defaultInputs = {
        name: 'Benchmark',
        tool: 'cargo',
        'output-file-path': 'out.txt',
        'gh-pages-branch': 'gh-pages',
        'benchmark-data-dir-path': '.',
        'github-token': '',
        'auto-push': 'false',
        'skip-fetch-gh-pages': 'false',
        'comment-on-alert': 'false',
        'alert-threshold': '200%',
        'fail-on-alert': 'false',
        'alert-comment-cc-users': '',
        'external-data-json-path': '',
        'max-items-in-chart': '',
    };

    const validationTests: Array<{
        what: string;
        inputs: Inputs;
        expected: RegExp;
    }> = [
        {
            what: 'wrong name',
            inputs: { ...defaultInputs, name: '' },
            expected: /^Error: Name must not be empty$/,
        },
        {
            what: 'wrong tool',
            inputs: { ...defaultInputs, tool: 'foo' },
            expected: /^Error: Invalid value 'foo' for 'tool' input/,
        },
        {
            what: 'output file does not exist',
            inputs: { ...defaultInputs, 'output-file-path': 'foo.txt' },
            expected: /^Error: Invalid value for 'output-file-path'/,
        },
        {
            what: 'output file is actually directory',
            inputs: { ...defaultInputs, 'output-file-path': '.' },
            expected: /Specified path '.*' is not a file/,
        },
        {
            what: 'wrong GitHub pages branch name',
            inputs: { ...defaultInputs, 'gh-pages-branch': '' },
            expected: /^Error: Branch value must not be empty/,
        },
        // Cannot check 'benchmark-data-dir-path' invalidation because it throws an error only when
        // current working directory is not obtainable.
        {
            what: 'auto-push is set but github-token is not set',
            inputs: { ...defaultInputs, 'auto-push': 'true', 'github-token': '' },
            expected: /'auto-push' is enabled but 'github-token' is not set/,
        },
        {
            what: 'auto-push is set to other than boolean',
            inputs: { ...defaultInputs, 'auto-push': 'hello', 'github-token': 'dummy' },
            expected: /'auto-push' input must be boolean value 'true' or 'false' but got 'hello'/,
        },
        {
            what: 'alert-threshold does not have percentage value',
            inputs: { ...defaultInputs, 'alert-threshold': '1.2' },
            expected: /'alert-threshold' input must ends with '%' for percentage value/,
        },
        {
            what: 'alert-threshold does not have correct percentage number',
            inputs: { ...defaultInputs, 'alert-threshold': 'foo%' },
            expected: /Specified value 'foo' in 'alert-threshold' input cannot be parsed as float number/,
        },
        {
            what: 'comment-on-alert is set but github-token is not set',
            inputs: { ...defaultInputs, 'comment-on-alert': 'true', 'github-token': '' },
            expected: /'comment-on-alert' is enabled but 'github-token' is not set/,
        },
        {
            what: 'user names in alert-comment-cc-users is not starting with @',
            inputs: { ...defaultInputs, 'alert-comment-cc-users': '@foo,bar' },
            expected: /User name in 'alert-comment-cc-users' input must start with '@' but got 'bar'/,
        },
        {
            what: 'external data file is actually directory',
            inputs: { ...defaultInputs, 'external-data-json-path': '.' },
            expected: /must be file but it is actually directory/,
        },
        {
            what: 'both external-data-json-path and auto-push are set at the same time',
            inputs: {
                ...defaultInputs,
                'external-data-json-path': 'external.json',
                'auto-push': 'true',
                'github-token': 'dummy',
            },
            expected: /auto-push must be false when external-data-json-path is set/,
        },
        {
            what: 'invalid integer value for max-items-in-chart',
            inputs: {
                ...defaultInputs,
                'max-items-in-chart': '3.14',
            },
            expected: /'max-items-in-chart' input must be unsigned integer but got '3.14'/,
        },
        {
            what: 'max-items-in-chart must not be zero',
            inputs: {
                ...defaultInputs,
                'max-items-in-chart': '0',
            },
            expected: /'max-items-in-chart' input value must be one or more/,
        },
        {
            what: 'alert-threshold must not be empty',
            inputs: {
                ...defaultInputs,
                'alert-threshold': '',
            },
            expected: /'alert-threshold' input must not be empty/,
        },
        {
            what: 'fail-threshold does not have percentage value',
            inputs: { ...defaultInputs, 'fail-threshold': '1.2' },
            expected: /'fail-threshold' input must ends with '%' for percentage value/,
        },
        {
            what: 'fail-threshold does not have correct percentage number',
            inputs: { ...defaultInputs, 'fail-threshold': 'foo%' },
            expected: /Specified value 'foo' in 'fail-threshold' input cannot be parsed as float number/,
        },
        {
            what: 'fail-threshold is smaller than alert-threshold',
            inputs: { ...defaultInputs, 'alert-threshold': '150%', 'fail-threshold': '120%' },
            expected: /'alert-threshold' value must be smaller than 'fail-threshold' value but got 1.5 > 1.2/,
        },
    ];

    it.each(validationTests)('validates $what', async function (test) {
        mockInputs(test.inputs);
        await A.rejects(configFromJobInput, test.expected);
    });

    interface ExpectedResult {
        name: string;
        tool: string;
        ghPagesBranch: string;
        ghRepository: string | undefined;
        githubToken: string | undefined;
        autoPush: boolean;
        skipFetchGhPages: boolean;
        commentOnAlert: boolean;
        alertThreshold: number;
        failOnAlert: boolean;
        alertCommentCcUsers: string[];
        hasExternalDataJsonPath: boolean;
        maxItemsInChart: null | number;
        failThreshold: number | null;
    }

    const defaultExpected: ExpectedResult = {
        name: 'Benchmark',
        tool: 'cargo',
        ghPagesBranch: 'gh-pages',
        ghRepository: undefined,
        autoPush: false,
        skipFetchGhPages: false,
        githubToken: undefined,
        commentOnAlert: false,
        alertThreshold: 2,
        failOnAlert: false,
        alertCommentCcUsers: [],
        hasExternalDataJsonPath: false,
        maxItemsInChart: null,
        failThreshold: null,
    };

    const returnedConfigTests: Array<{
        what: string;
        inputs: any;
        expected: ExpectedResult;
    }> = [
        ...VALID_TOOLS.map((tool: string) => ({
            what: 'valid tool ' + tool,
            inputs: { ...defaultInputs, tool },
            expected: { ...defaultExpected, tool },
        })),
        ...(
            [
                ['auto-push', 'autoPush'],
                ['skip-fetch-gh-pages', 'skipFetchGhPages'],
                ['comment-on-alert', 'commentOnAlert'],
                ['fail-on-alert', 'failOnAlert'],
            ] as const
        )
            .map(([name, prop]) =>
                ['true', 'false'].map((v) => ({
                    what: `boolean input ${name} set to '${v}'`,
                    inputs: { ...defaultInputs, 'github-token': 'dummy', [name]: v },
                    expected: { ...defaultExpected, githubToken: 'dummy', [prop]: v === 'true' },
                })),
            )
            .flat(),
        {
            what: 'with specified name',
            inputs: { ...defaultInputs, name: 'My Name is...' },
            expected: { ...defaultExpected, name: 'My Name is...' },
        },
        {
            what: 'with specified GitHub Pages branch',
            inputs: { ...defaultInputs, 'gh-pages-branch': 'master' },
            expected: { ...defaultExpected, ghPagesBranch: 'master' },
        },
        ...(
            [
                ['150%', 1.5],
                ['0%', 0],
                ['123.4%', 1.234],
            ] as Array<[string, number]>
        ).map(([v, e]) => ({
            what: `with alert threshold ${v}`,
            inputs: { ...defaultInputs, 'alert-threshold': v },
            expected: { ...defaultExpected, alertThreshold: e },
        })),
        ...(
            [
                ['@foo', ['@foo']],
                ['@foo,@bar', ['@foo', '@bar']],
                ['@foo, @bar ', ['@foo', '@bar']],
            ] as Array<[string, string[]]>
        ).map(([v, e]) => ({
            what: `with comment CC users ${v}`,
            inputs: { ...defaultInputs, 'alert-comment-cc-users': v },
            expected: { ...defaultExpected, alertCommentCcUsers: e },
        })),
        {
            what: 'external JSON file',
            inputs: { ...defaultInputs, 'external-data-json-path': 'external.json' },
            expected: { ...defaultExpected, hasExternalDataJsonPath: true },
        },
        {
            what: 'max items in chart',
            inputs: { ...defaultInputs, 'max-items-in-chart': '50' },
            expected: { ...defaultExpected, maxItemsInChart: 50 },
        },
        {
            what: 'different failure threshold from alert threshold',
            inputs: { ...defaultInputs, 'fail-threshold': '300%' },
            expected: { ...defaultExpected, failThreshold: 3.0 },
        },
        {
            what: 'boolean value parsing an empty input as false',
            inputs: {
                ...defaultInputs,
                'skip-fetch-gh-pages': '',
                'comment-on-alert': '',
                'fail-on-alert': '',
            },
            expected: defaultExpected,
        },
    ];

    it.each(returnedConfigTests)('returns validated config with $what', async function (test) {
        mockInputs(test.inputs);
        const actual = await configFromJobInput();
        A.equal(actual.name, test.expected.name);
        A.equal(actual.tool, test.expected.tool);
        A.equal(actual.ghPagesBranch, test.expected.ghPagesBranch);
        A.equal(actual.githubToken, test.expected.githubToken);
        A.equal(actual.skipFetchGhPages, test.expected.skipFetchGhPages);
        A.equal(actual.commentOnAlert, test.expected.commentOnAlert);
        A.equal(actual.failOnAlert, test.expected.failOnAlert);
        A.equal(actual.alertThreshold, test.expected.alertThreshold);
        A.deepEqual(actual.alertCommentCcUsers, test.expected.alertCommentCcUsers);
        A.ok(path.isAbsolute(actual.outputFilePath), actual.outputFilePath);
        A.ok(path.isAbsolute(actual.benchmarkDataDirPath), actual.benchmarkDataDirPath);
        A.equal(actual.maxItemsInChart, test.expected.maxItemsInChart);
        if (test.expected.failThreshold === null) {
            A.equal(actual.failThreshold, test.expected.alertThreshold);
        } else {
            A.equal(actual.failThreshold, test.expected.failThreshold);
        }

        if (test.expected.hasExternalDataJsonPath) {
            A.equal(typeof actual.externalDataJsonPath, 'string');
            A.ok(path.isAbsolute(actual.externalDataJsonPath as string), actual.externalDataJsonPath);
        } else {
            A.equal(actual.externalDataJsonPath, undefined);
        }
    });

    it('resolves relative paths in config', async function () {
        mockInputs({
            ...defaultInputs,
            'output-file-path': 'out.txt',
            'benchmark-data-dir-path': 'path/to/output',
        });

        const config = await configFromJobInput();
        A.equal(config.name, 'Benchmark');
        A.equal(config.tool, 'cargo');
        A.ok(path.isAbsolute(config.outputFilePath), config.outputFilePath);
        A.ok(config.outputFilePath.endsWith('out.txt'), config.outputFilePath);
        A.ok(path.isAbsolute(config.benchmarkDataDirPath), config.benchmarkDataDirPath);
        A.ok(config.benchmarkDataDirPath.endsWith('output'), config.benchmarkDataDirPath);
    });

    it('does not change absolute paths in config', async function () {
        const outFile = path.resolve('out.txt');
        const dataDir = path.resolve('path/to/output');
        mockInputs({
            ...defaultInputs,
            'output-file-path': outFile,
            'benchmark-data-dir-path': dataDir,
        });

        const config = await configFromJobInput();
        A.equal(config.outputFilePath, outFile);
        A.equal(config.benchmarkDataDirPath, dataDir);
    });

    it('resolves home directory in output directory path', async function () {
        const home = os.homedir();
        const absCwd = process.cwd();
        if (!absCwd.startsWith(home)) {
            // Test was not run under home directory so "~" in paths cannot be tested
            fail('Test was not run under home directory so "~" in paths cannot be tested');
        }

        const cwd = path.join('~', absCwd.slice(home.length));
        const file = path.join(cwd, 'out.txt');
        const dir = path.join(cwd, 'outdir');

        mockInputs({
            ...defaultInputs,
            'output-file-path': file,
            'benchmark-data-dir-path': dir,
        });

        const config = await configFromJobInput();
        A.ok(path.isAbsolute(config.outputFilePath), config.outputFilePath);
        A.equal(config.outputFilePath, path.join(absCwd, 'out.txt'));
        A.ok(path.isAbsolute(config.benchmarkDataDirPath), config.benchmarkDataDirPath);
        A.equal(config.benchmarkDataDirPath, path.join(absCwd, 'outdir'));
    });

    describe('tool-options', () => {
        const goInputs = { ...defaultInputs, tool: 'go' };

        it('defaults every tool option when tool-options is not set', async () => {
            mockInputs({ ...goInputs });
            const config = await configFromJobInput();
            A.deepEqual(config.toolOptions, {
                go: { forcePackageSuffix: false },
                benchmarkdotnet: { timeUnit: 'ns' },
                pytest: { useCommitInfo: false },
            });
        });

        it('defaults every tool option when tool-options is empty or blank', async () => {
            for (const input of ['', '  \n', '# only a comment\n']) {
                mockInputs({ ...goInputs, 'tool-options': input });
                const config = await configFromJobInput();
                A.deepEqual(
                    config.toolOptions,
                    {
                        go: { forcePackageSuffix: false },
                        benchmarkdotnet: { timeUnit: 'ns' },
                        pytest: { useCommitInfo: false },
                    },
                    JSON.stringify(input),
                );
            }
        });

        it('defaults the options of the current tool when its block is empty', async () => {
            mockInputs({ ...goInputs, 'tool-options': 'go:\n' });
            const config = await configFromJobInput();
            A.equal(config.toolOptions.go.forcePackageSuffix, false);
        });

        it('parses the options nested under the current tool', async () => {
            mockInputs({ ...goInputs, 'tool-options': 'go:\n  force-package-suffix: true\n' });
            const config = await configFromJobInput();
            A.equal(config.toolOptions.go.forcePackageSuffix, true);
        });

        it('parses flow style YAML', async () => {
            mockInputs({ ...goInputs, 'tool-options': '{ go: { force-package-suffix: true } }' });
            const config = await configFromJobInput();
            A.equal(config.toolOptions.go.forcePackageSuffix, true);
        });

        const errorTests: Array<{ what: string; inputs: Inputs; expected: RegExp }> = [
            {
                what: 'invalid YAML',
                inputs: { ...goInputs, 'tool-options': 'go: [\n' },
                expected: /'tool-options' input is not valid YAML/,
            },
            {
                what: 'a scalar instead of a mapping',
                inputs: { ...goInputs, 'tool-options': 'force-package-suffix' },
                expected:
                    /'tool-options' input must be a YAML mapping with the options nested under the tool name \(e\.g\. 'go:'\) but got string "force-package-suffix"/,
            },
            {
                what: 'a list instead of a mapping',
                inputs: { ...goInputs, 'tool-options': '- go\n' },
                expected: /'tool-options' input must be a YAML mapping .* but got a list/,
            },
            {
                what: 'options not nested under the tool name',
                inputs: { ...goInputs, 'tool-options': 'force-package-suffix: true\n' },
                expected: /'tool-options\.force-package-suffix' given but tool is go/,
            },
            {
                what: 'a block for another tool',
                inputs: { ...defaultInputs, tool: 'pytest', 'tool-options': 'go:\n  force-package-suffix: true\n' },
                expected: /'tool-options\.go' given but tool is pytest/,
            },
            {
                what: 'a block for another tool next to the current one',
                inputs: { ...goInputs, 'tool-options': 'go:\n  force-package-suffix: true\ncargo: {}\n' },
                expected: /'tool-options\.cargo' given but tool is go/,
            },
            {
                what: 'a block for a tool which has no options',
                inputs: { ...defaultInputs, tool: 'cargo', 'tool-options': 'cargo:\n  foo: true\n' },
                expected: /'tool-options\.cargo' given but tool cargo has no options/,
            },
            {
                what: 'a tool block which is not a mapping',
                inputs: { ...goInputs, 'tool-options': 'go: true\n' },
                expected: /'tool-options\.go' must be a mapping of option names to values but got boolean true/,
            },
            {
                what: 'an unknown option',
                inputs: { ...goInputs, 'tool-options': 'go:\n  force-suffix: true\n' },
                expected:
                    /Unknown option 'tool-options\.go\.force-suffix'\. Allowed options for go: force-package-suffix/,
            },
            {
                what: 'a camelCase option name',
                inputs: { ...goInputs, 'tool-options': 'go:\n  forcePackageSuffix: true\n' },
                expected: /Unknown option 'tool-options\.go\.forcePackageSuffix'/,
            },
            {
                what: 'an inherited property name as option',
                inputs: { ...goInputs, 'tool-options': 'go:\n  constructor: true\n' },
                expected:
                    /Unknown option 'tool-options\.go\.constructor'\. Allowed options for go: force-package-suffix/,
            },
            {
                what: 'a YAML set instead of a mapping',
                inputs: { ...goInputs, 'tool-options': '!!set { go }\n' },
                expected: /'tool-options' input must be a YAML mapping .* but got a set/,
            },
            {
                what: 'a tool block which is a YAML set',
                inputs: { ...goInputs, 'tool-options': 'go: !!set { force-package-suffix }\n' },
                expected: /'tool-options\.go' must be a mapping of option names to values but got a set/,
            },
            {
                what: 'a string for a boolean option',
                inputs: { ...goInputs, 'tool-options': 'go:\n  force-package-suffix: "true"\n' },
                expected: /'tool-options\.go\.force-package-suffix' must be true or false but got string "true"/,
            },
            {
                what: 'a number for a boolean option',
                inputs: { ...goInputs, 'tool-options': 'go:\n  force-package-suffix: 1\n' },
                expected: /'tool-options\.go\.force-package-suffix' must be true or false but got number 1/,
            },
            {
                what: 'a YAML 1.1 style boolean',
                inputs: { ...goInputs, 'tool-options': 'go:\n  force-package-suffix: yes\n' },
                expected: /must be true or false but got string "yes"/,
            },
            {
                what: 'a duplicate key',
                inputs: {
                    ...goInputs,
                    'tool-options': 'go:\n  force-package-suffix: true\n  force-package-suffix: false\n',
                },
                expected: /'tool-options' input is not valid YAML/,
            },
        ];

        for (const t of errorTests) {
            it(`throws on ${t.what}`, async () => {
                mockInputs(t.inputs);
                await A.rejects(configFromJobInput, t.expected);
            });
        }
    });

    describe('tool-options.benchmarkdotnet.time-unit', () => {
        const dotnetInputs = { ...defaultInputs, tool: 'benchmarkdotnet' };

        it.each(['ns', 'us', 'ms', 's'] as const)('parses time-unit %s', async (unit) => {
            mockInputs({ ...dotnetInputs, 'tool-options': `benchmarkdotnet:\n  time-unit: ${unit}\n` });
            const config = await configFromJobInput();
            A.equal(config.toolOptions.benchmarkdotnet.timeUnit, unit);
        });

        it('defaults time-unit to ns when not set', async () => {
            mockInputs({ ...dotnetInputs });
            const config = await configFromJobInput();
            A.equal(config.toolOptions.benchmarkdotnet.timeUnit, 'ns');
        });

        it('throws on an invalid time-unit value', async () => {
            mockInputs({ ...dotnetInputs, 'tool-options': 'benchmarkdotnet:\n  time-unit: GBps\n' });
            await A.rejects(
                configFromJobInput,
                /'tool-options\.benchmarkdotnet\.time-unit' must be one of 'ns', 'us', 'ms', 's' but got string "GBps"/,
            );
        });

        it('throws when given for another tool', async () => {
            mockInputs({ ...defaultInputs, tool: 'go', 'tool-options': 'benchmarkdotnet:\n  time-unit: us\n' });
            await A.rejects(configFromJobInput, /'tool-options\.benchmarkdotnet' given but tool is go/);
        });
    });

    describe('tool-options.pytest.use-commit-info', () => {
        const pytestInputs = { ...defaultInputs, tool: 'pytest' };

        it.each([true, false])('parses use-commit-info %s', async (value) => {
            mockInputs({ ...pytestInputs, 'tool-options': `pytest:\n  use-commit-info: ${value}\n` });
            const config = await configFromJobInput();
            A.equal(config.toolOptions.pytest.useCommitInfo, value);
        });

        it('defaults use-commit-info to false when not set', async () => {
            mockInputs({ ...pytestInputs });
            const config = await configFromJobInput();
            A.equal(config.toolOptions.pytest.useCommitInfo, false);
        });

        it('throws on an invalid use-commit-info value', async () => {
            mockInputs({ ...pytestInputs, 'tool-options': 'pytest:\n  use-commit-info: invalid\n' });
            await A.rejects(
                configFromJobInput,
                /'tool-options\.pytest\.use-commit-info' must be true or false but got string "invalid"/,
            );
        });

        it('throws when given for another tool', async () => {
            mockInputs({ ...defaultInputs, tool: 'cargo', 'tool-options': 'pytest:\n  use-commit-info: true\n' });
            await A.rejects(configFromJobInput, /'tool-options\.pytest' given but tool is cargo/);
        });
    });

    describe('go-force-package-suffix (deprecated alias of tool-options.go.force-package-suffix)', () => {
        const goInputs = { ...defaultInputs, tool: 'go' };

        it('sets the option to true', async () => {
            mockInputs({ ...goInputs, 'go-force-package-suffix': 'true' });
            const config = await configFromJobInput();
            A.equal(config.toolOptions.go.forcePackageSuffix, true);
        });

        it('sets the option to false', async () => {
            mockInputs({ ...goInputs, 'go-force-package-suffix': 'false' });
            const config = await configFromJobInput();
            A.equal(config.toolOptions.go.forcePackageSuffix, false);
        });

        it('defaults the option to false when not set', async () => {
            mockInputs({ ...goInputs });
            const config = await configFromJobInput();
            A.equal(config.toolOptions.go.forcePackageSuffix, false);
        });

        it('is accepted when it agrees with tool-options', async () => {
            mockInputs({
                ...goInputs,
                'go-force-package-suffix': 'true',
                'tool-options': 'go:\n  force-package-suffix: true\n',
            });
            const config = await configFromJobInput();
            A.equal(config.toolOptions.go.forcePackageSuffix, true);
        });

        it('throws when it disagrees with tool-options', async () => {
            mockInputs({
                ...goInputs,
                'go-force-package-suffix': 'true',
                'tool-options': 'go:\n  force-package-suffix: false\n',
            });
            await A.rejects(
                configFromJobInput,
                /'go-force-package-suffix' input \(true\) and 'tool-options\.go\.force-package-suffix' \(false\) disagree/,
            );
        });

        it('is ignored for other tools, as before', async () => {
            mockInputs({ ...defaultInputs, tool: 'cargo', 'go-force-package-suffix': 'true' });
            const config = await configFromJobInput();
            A.equal(config.toolOptions.go.forcePackageSuffix, false);
        });

        it('throws on invalid value', async () => {
            mockInputs({ ...goInputs, 'go-force-package-suffix': 'invalid' });
            await A.rejects(
                configFromJobInput,
                /'go-force-package-suffix' input must be boolean value 'true' or 'false' but got 'invalid'/,
            );
        });
    });
});
