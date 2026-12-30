import { strict as A } from 'assert';
import { shortSha } from '../../src/commit/shortSha';

describe('shortSha()', function () {
    it('returns the first 7 characters', function () {
        A.equal(shortSha('2631f8ce7b85fb454306585fbb22397a30d24618'), '2631f8c');
    });

    it('returns a sha shorter than 7 characters unchanged', function () {
        A.equal(shortSha('abc'), 'abc');
    });
});
