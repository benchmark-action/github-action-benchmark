import { strict as A } from 'assert';
import * as YAML from 'yaml';
import { describeYamlValue } from '../../src/toolOptions/describeYamlValue';

describe('describeYamlValue()', () => {
    it.each([
        [null, 'null'],
        [['go'], 'a list'],
        [new Set(['go']), 'a set'],
        [{ go: true }, 'a mapping'],
        [new Map(), 'a Map'],
        [true, 'boolean true'],
        [1, 'number 1'],
        [Infinity, 'number Infinity'],
        [-Infinity, 'number -Infinity'],
        [NaN, 'number NaN'],
        ['yes', 'string "yes"'],
    ])('describes %p as %s', (value, expected) => {
        A.equal(describeYamlValue(value), expected);
    });

    it.each([
        ['go: !!omap [ { a: 1 } ]\n', 'a Map'],
        ['go: .inf\n', 'number Infinity'],
        ['go: -.inf\n', 'number -Infinity'],
        ['go: .nan\n', 'number NaN'],
    ])('describes the value parsed from %p as %s', (input, expected) => {
        A.equal(describeYamlValue(YAML.parse(input, { schema: 'core' }).go), expected);
    });
});
