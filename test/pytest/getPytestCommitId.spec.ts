import { strict as A } from 'assert';
import { getPytestCommitId } from '../../src/pytest/getPytestCommitId';

const id = '9d55ab0434c9088746ae2d134702d782bf088644';

describe('getPytestCommitId()', () => {
    it('returns a full commit id', () => {
        A.equal(getPytestCommitId(id), id);
    });

    it('lowercases the id, like the benchmark-commit input', () => {
        A.equal(getPytestCommitId(id.toUpperCase()), id);
    });

    it.each([
        ['the unversioned placeholder', 'unversioned'],
        ['the unknown placeholder', 'unknown'],
        ['a short id', id.slice(0, 7)],
        ['an id which is too long', `${id}0`],
        ['an id with a line break', `${id}\n`],
        ['40 characters which are not all hexadecimal', `${id.slice(0, 39)}g`],
        ['an empty string', ''],
        ['undefined', undefined],
        ['null', null],
        ['a number', 1234567],
        ['a list holding an id', [id]],
    ])('ignores %s', (_, value) => {
        A.equal(getPytestCommitId(value), undefined);
    });
});
