import { strict as A } from 'assert';
import { ToolType } from '../../src/config';
import { buildToolOptions } from '../../src/toolOptions/buildToolOptions';
import { parseToolOptions } from '../../src/toolOptions/parseToolOptions';

function toolOptionsFrom(input: string, tool: ToolType) {
    return buildToolOptions(tool, parseToolOptions(input, tool));
}

describe('parseToolOptions()', () => {
    it('defaults every tool option when tool-options is not set', () => {
        A.deepEqual(buildToolOptions('go', new Map()), {
            go: { forcePackageSuffix: false },
            benchmarkdotnet: { timeUnit: 'ns' },
            pytest: { useCommitInfo: false },
        });
    });

    it('defaults every tool option when tool-options is empty or blank', () => {
        for (const input of ['', '  \n', '# only a comment\n']) {
            A.deepEqual(
                toolOptionsFrom(input, 'go'),
                {
                    go: { forcePackageSuffix: false },
                    benchmarkdotnet: { timeUnit: 'ns' },
                    pytest: { useCommitInfo: false },
                },
                JSON.stringify(input),
            );
        }
    });

    it('defaults the options of the current tool when its block is empty', () => {
        A.equal(toolOptionsFrom('go:\n', 'go').go.forcePackageSuffix, false);
    });

    it('parses the options nested under the current tool', () => {
        A.equal(toolOptionsFrom('go:\n  force-package-suffix: true\n', 'go').go.forcePackageSuffix, true);
    });

    it('parses flow style YAML', () => {
        A.equal(toolOptionsFrom('{ go: { force-package-suffix: true } }', 'go').go.forcePackageSuffix, true);
    });

    it('returns only the options given explicitly', () => {
        A.deepEqual(
            parseToolOptions('go:\n  force-package-suffix: true\n', 'go'),
            new Map([['force-package-suffix', true]]),
        );
        A.deepEqual(parseToolOptions('go:\n', 'go'), new Map());
    });

    const errorTests: Array<{ what: string; tool: ToolType; input: string; expected: RegExp }> = [
        {
            what: 'invalid YAML',
            tool: 'go',
            input: 'go: [\n',
            expected: /'tool-options' input is not valid YAML/,
        },
        {
            what: 'a scalar instead of a mapping',
            tool: 'go',
            input: 'force-package-suffix',
            expected:
                /'tool-options' input must be a YAML mapping with the options nested under the tool name \(e\.g\. 'go:'\) but got string "force-package-suffix"/,
        },
        {
            what: 'a list instead of a mapping',
            tool: 'go',
            input: '- go\n',
            expected: /'tool-options' input must be a YAML mapping .* but got a list/,
        },
        {
            what: 'options not nested under the tool name',
            tool: 'go',
            input: 'force-package-suffix: true\n',
            expected: /'tool-options\.force-package-suffix' given but tool is go/,
        },
        {
            what: 'a block for another tool',
            tool: 'pytest',
            input: 'go:\n  force-package-suffix: true\n',
            expected: /'tool-options\.go' given but tool is pytest/,
        },
        {
            what: 'a block for another tool next to the current one',
            tool: 'go',
            input: 'go:\n  force-package-suffix: true\ncargo: {}\n',
            expected: /'tool-options\.cargo' given but tool is go/,
        },
        {
            what: 'a block for a tool which has no options',
            tool: 'cargo',
            input: 'cargo:\n  foo: true\n',
            expected: /'tool-options\.cargo' given but tool cargo has no options/,
        },
        {
            what: 'a tool block which is not a mapping',
            tool: 'go',
            input: 'go: true\n',
            expected: /'tool-options\.go' must be a mapping of option names to values but got boolean true/,
        },
        {
            what: 'an unknown option',
            tool: 'go',
            input: 'go:\n  force-suffix: true\n',
            expected: /Unknown option 'tool-options\.go\.force-suffix'\. Allowed options for go: force-package-suffix/,
        },
        {
            what: 'a camelCase option name',
            tool: 'go',
            input: 'go:\n  forcePackageSuffix: true\n',
            expected: /Unknown option 'tool-options\.go\.forcePackageSuffix'/,
        },
        {
            what: 'an inherited property name as option',
            tool: 'go',
            input: 'go:\n  constructor: true\n',
            expected: /Unknown option 'tool-options\.go\.constructor'\. Allowed options for go: force-package-suffix/,
        },
        {
            what: 'a YAML set instead of a mapping',
            tool: 'go',
            input: '!!set { go }\n',
            expected: /'tool-options' input must be a YAML mapping .* but got a set/,
        },
        {
            what: 'a tool block which is a YAML set',
            tool: 'go',
            input: 'go: !!set { force-package-suffix }\n',
            expected: /'tool-options\.go' must be a mapping of option names to values but got a set/,
        },
        {
            what: 'a string for a boolean option',
            tool: 'go',
            input: 'go:\n  force-package-suffix: "true"\n',
            expected: /'tool-options\.go\.force-package-suffix' must be true or false but got string "true"/,
        },
        {
            what: 'a number for a boolean option',
            tool: 'go',
            input: 'go:\n  force-package-suffix: 1\n',
            expected: /'tool-options\.go\.force-package-suffix' must be true or false but got number 1/,
        },
        {
            what: 'a YAML 1.1 style boolean',
            tool: 'go',
            input: 'go:\n  force-package-suffix: yes\n',
            expected: /must be true or false but got string "yes"/,
        },
        {
            what: 'a YAML 1.1 style boolean under a %YAML 1.1 directive',
            tool: 'go',
            input: '%YAML 1.1\n---\ngo:\n  force-package-suffix: yes\n',
            expected: /must be true or false but got string "yes"/,
        },
        {
            what: 'a duplicate key',
            tool: 'go',
            input: 'go:\n  force-package-suffix: true\n  force-package-suffix: false\n',
            expected: /'tool-options' input is not valid YAML/,
        },
    ];

    for (const t of errorTests) {
        it(`throws on ${t.what}`, () => {
            A.throws(() => parseToolOptions(t.input, t.tool), t.expected);
        });
    }

    describe('benchmarkdotnet.time-unit', () => {
        it.each(['ns', 'us', 'ms', 's'] as const)('parses time-unit %s', (unit) => {
            A.equal(
                toolOptionsFrom(`benchmarkdotnet:\n  time-unit: ${unit}\n`, 'benchmarkdotnet').benchmarkdotnet.timeUnit,
                unit,
            );
        });

        it('defaults time-unit to ns when not set', () => {
            A.equal(toolOptionsFrom('', 'benchmarkdotnet').benchmarkdotnet.timeUnit, 'ns');
        });

        it('throws on an invalid time-unit value', () => {
            A.throws(
                () => parseToolOptions('benchmarkdotnet:\n  time-unit: GBps\n', 'benchmarkdotnet'),
                /'tool-options\.benchmarkdotnet\.time-unit' must be one of 'ns', 'us', 'ms', 's' but got string "GBps"/,
            );
        });

        it('throws when given for another tool', () => {
            A.throws(
                () => parseToolOptions('benchmarkdotnet:\n  time-unit: us\n', 'go'),
                /'tool-options\.benchmarkdotnet' given but tool is go/,
            );
        });
    });

    describe('pytest.use-commit-info', () => {
        it.each([true, false])('parses use-commit-info %s', (value) => {
            A.equal(toolOptionsFrom(`pytest:\n  use-commit-info: ${value}\n`, 'pytest').pytest.useCommitInfo, value);
        });

        it('defaults use-commit-info to false when not set', () => {
            A.equal(toolOptionsFrom('', 'pytest').pytest.useCommitInfo, false);
        });

        it('throws on an invalid use-commit-info value', () => {
            A.throws(
                () => parseToolOptions('pytest:\n  use-commit-info: invalid\n', 'pytest'),
                /'tool-options\.pytest\.use-commit-info' must be true or false but got string "invalid"/,
            );
        });

        it('throws when given for another tool', () => {
            A.throws(
                () => parseToolOptions('pytest:\n  use-commit-info: true\n', 'cargo'),
                /'tool-options\.pytest' given but tool is cargo/,
            );
        });
    });
});
