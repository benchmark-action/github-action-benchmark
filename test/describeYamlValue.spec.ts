import { strict as A } from 'assert';
import { describeYamlValue } from '../src/toolOptions/describeYamlValue';

describe('describeYamlValue()', () => {
    it.each([
        [null, 'null'],
        [['go'], 'a list'],
        [new Set(['go']), 'a set'],
        [{ go: true }, 'a mapping'],
        [new Map(), 'a mapping'],
        [true, 'boolean true'],
        [1, 'number 1'],
        ['yes', 'string "yes"'],
    ])('describes %p as %s', (value, expected) => {
        A.equal(describeYamlValue(value), expected);
    });
});
