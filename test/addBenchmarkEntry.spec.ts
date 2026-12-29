import { strict as A } from 'assert';
import { addBenchmarkEntry } from '../src/addBenchmarkEntry';
import { Benchmark } from '../src/extract';

jest.mock('@actions/core', () => ({ debug: jest.fn() }));

describe('addBenchmarkEntry()', () => {
    function entry(commitId: string, benchmarkCommitId?: string): Benchmark {
        return {
            commit: { author: {}, committer: {}, id: commitId, message: '', url: '' },
            ...(benchmarkCommitId && { benchmarkCommit: { id: benchmarkCommitId } }),
            date: 0,
            tool: 'pytest',
            benches: [{ name: 'bench', value: 1, unit: 'iter/sec' }],
        };
    }

    it.each([
        {
            it: 'skips results of the same benchmarked commit, even when different commits triggered them',
            stored: [entry('trigger1', 'bench1'), entry('trigger2', 'bench2')],
            added: entry('trigger3', 'bench2'),
        },
        {
            it: 'compares different benchmarked commits, even when the same commit triggered them',
            stored: [entry('trigger1', 'bench1')],
            added: entry('trigger1', 'bench2'),
        },
        {
            it: 'compares against old data without a benchmarked commit',
            stored: [entry('trigger1')],
            added: entry('trigger2', 'bench2'),
        },
        {
            it: 'recognizes old data of the commit that is now given as the benchmarked commit',
            stored: [entry('bench1'), entry('bench2')],
            added: entry('trigger3', 'bench2'),
        },
        {
            it: 'skips results of the same triggering commit when no benchmarked commit is stored',
            stored: [entry('trigger1'), entry('trigger2')],
            added: entry('trigger2'),
        },
    ])('$it', ({ stored, added }) => {
        const { prevBench } = addBenchmarkEntry('Benchmark', added, { Benchmark: [...stored] }, null);
        A.equal(prevBench, stored[0]);
    });

    it('finds no previous result when only the same benchmarked commit is stored', () => {
        const entries = { Benchmark: [entry('trigger1', 'bench1')] };
        A.equal(addBenchmarkEntry('Benchmark', entry('trigger2', 'bench1'), entries, null).prevBench, null);
    });
});
