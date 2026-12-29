/* eslint-disable @typescript-eslint/naming-convention */
import { strict as A } from 'assert';
import { getPytestCommitId } from '../../src/pytest/getPytestCommitId';

const id = '9d55ab0434c9088746ae2d134702d782bf088644';

describe('getPytestCommitId()', () => {
    const outputWithId = (value: unknown) => JSON.stringify({ commit_info: { id: value }, benchmarks: [] });

    it('returns the commit id from commit_info when use-commit-info is on', () => {
        A.equal(getPytestCommitId(outputWithId(id), { useCommitInfo: true }), id);
    });

    it('returns nothing when use-commit-info is off', () => {
        A.equal(getPytestCommitId(outputWithId(id), { useCommitInfo: false }), undefined);
    });

    it('lowercases the id, like the benchmark-commit input', () => {
        A.equal(getPytestCommitId(outputWithId(id.toUpperCase()), { useCommitInfo: true }), id);
    });

    it.each([
        ['the unversioned placeholder', 'unversioned'],
        ['the unknown placeholder', 'unknown'],
        ['a short id', id.slice(0, 7)],
        ['an id which is too long', `${id}0`],
        ['an id with a line break', `${id}\n`],
        ['40 characters which are not all hexadecimal', `${id.slice(0, 39)}g`],
        ['an empty string', ''],
        ['null', null],
        ['a number', 1234567],
        ['a list holding an id', [id]],
    ])('ignores %s', (_, value) => {
        A.equal(getPytestCommitId(outputWithId(value), { useCommitInfo: true }), undefined);
    });

    it.each([
        ['commit_info is missing', { benchmarks: [] }],
        ['commit_info is null', { commit_info: null, benchmarks: [] }],
        ['commit_info has no id', { commit_info: {}, benchmarks: [] }],
    ])('returns nothing when %s', (_, output) => {
        A.equal(getPytestCommitId(JSON.stringify(output), { useCommitInfo: true }), undefined);
    });
});
