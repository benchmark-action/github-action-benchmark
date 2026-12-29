import { strict as A } from 'assert';
import { resolveBenchmarkCommit } from '../../src/benchmarkCommit/resolveBenchmarkCommit';

describe('resolveBenchmarkCommit()', () => {
    it.each(['9d55ab0', '9d55ab0434c9088746ae2d134702d782bf088644'])('accepts %s', (id) => {
        A.equal(resolveBenchmarkCommit(id), id);
    });

    it('lowercases the id, so that it matches the same commit given in lowercase', () => {
        A.equal(resolveBenchmarkCommit('9D55AB0'), '9d55ab0');
    });

    it.each(['', undefined])('treats %p as unset', (input) => {
        A.equal(resolveBenchmarkCommit(input), undefined);
    });

    it.each([
        ['shorter than 7 characters', '9d55ab'],
        ['longer than 40 characters', '9d55ab0434c9088746ae2d134702d782bf0886440'],
        ['a branch name', 'main'],
        ['the output of jq for a missing field', 'null'],
        ['an id with something appended', '9d55ab0-dirty'],
        ['several lines', '9d55ab0\n9d55ab1'],
    ])('throws on %s', (_, input) => {
        A.throws(() => resolveBenchmarkCommit(input), {
            message: `'benchmark-commit' input must be a commit id of 7 to 40 hexadecimal characters but got '${input}'`,
        });
    });
});
