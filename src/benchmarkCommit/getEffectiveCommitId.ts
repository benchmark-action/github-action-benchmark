import type { Benchmark } from '../extract';

export function getEffectiveCommitId({ commit, benchmarkCommit }: Pick<Benchmark, 'commit' | 'benchmarkCommit'>) {
    return (benchmarkCommit?.id ?? commit.id).toLowerCase();
}
