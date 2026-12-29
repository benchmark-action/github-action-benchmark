import { strict as A } from 'assert';
import { getPytestRunTime } from '../../src/pytest/getPytestRunTime';

describe('getPytestRunTime()', () => {
    const output = JSON.stringify({ datetime: '2019-11-17T02:22:16.817862', benchmarks: [] });

    it('returns the time from datetime when use-commit-info is on', () => {
        A.equal(getPytestRunTime(output, { useCommitInfo: true }), Date.UTC(2019, 10, 17, 2, 22, 16, 817));
    });

    it('returns nothing when use-commit-info is off', () => {
        A.equal(getPytestRunTime(output, { useCommitInfo: false }), undefined);
    });

    it.each([
        ['missing', { benchmarks: [] }],
        ['invalid', { datetime: 'yesterday', benchmarks: [] }],
    ])('returns nothing when datetime is %s', (_, json) => {
        A.equal(getPytestRunTime(JSON.stringify(json), { useCommitInfo: true }), undefined);
    });
});
