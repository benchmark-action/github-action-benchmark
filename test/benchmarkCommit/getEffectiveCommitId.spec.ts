import { strict as A } from 'assert';
import { getEffectiveCommitId } from '../../src/benchmarkCommit/getEffectiveCommitId';

describe('getEffectiveCommitId()', () => {
    const commit = { author: {}, committer: {}, id: 'aaaaaaa', message: '', url: '' };

    it('returns the benchmarked commit when it is stored', () => {
        A.equal(getEffectiveCommitId({ commit, benchmarkCommit: { id: 'bbbbbbb' } }), 'bbbbbbb');
    });

    it('falls back to the triggering commit for data without a benchmarked commit', () => {
        A.equal(getEffectiveCommitId({ commit }), 'aaaaaaa');
    });

    it('lowercases both ids, so that stored ids match in any case', () => {
        A.equal(getEffectiveCommitId({ commit, benchmarkCommit: { id: 'BBBBBBB' } }), 'bbbbbbb');
        A.equal(getEffectiveCommitId({ commit: { ...commit, id: 'AAAAAAA' } }), 'aaaaaaa');
    });
});
