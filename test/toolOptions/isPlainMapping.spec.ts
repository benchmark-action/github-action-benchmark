import { strict as A } from 'assert';
import { isPlainMapping } from '../../src/toolOptions/isPlainMapping';

describe('isPlainMapping()', () => {
    it('accepts plain objects', () => {
        A.equal(isPlainMapping({}), true);
        A.equal(isPlainMapping({ go: {} }), true);
    });

    it.each([
        ['null', null],
        ['undefined', undefined],
        ['a string', 'go'],
        ['a boolean', true],
        ['a list', ['go']],
        ['a Set', new Set(['go'])],
        ['a Map', new Map([['go', {}]])],
        ['an object without a prototype', Object.create(null)],
    ])('rejects %s', (_, value) => {
        A.equal(isPlainMapping(value), false);
    });
});
