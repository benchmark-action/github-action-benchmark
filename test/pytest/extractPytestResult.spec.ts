/* eslint-disable @typescript-eslint/naming-convention */
import { strict as A } from 'assert';
import { extractPytestResult } from '../../src/pytest/extractPytestResult';

const id = '9d55ab0434c9088746ae2d134702d782bf088644';
const datetime = '2019-11-17T02:22:16.817862';
const time = Date.UTC(2019, 10, 17, 2, 22, 16, 817);

const bench = {
    fullname: 'test_bench.py::test_fast',
    stats: { ops: 1000, stddev: 0.5, mean: 0.002, rounds: 10 },
};

function buildOutput(fields: Record<string, unknown> = {}): string {
    return JSON.stringify({ commit_info: { id }, datetime, benchmarks: [bench], ...fields });
}

describe('extractPytestResult()', () => {
    const on = { useCommitInfo: true };
    const off = { useCommitInfo: false };

    it('extracts the benchmarks', () => {
        const { benches } = extractPytestResult(buildOutput(), off);
        A.deepEqual(benches, [
            {
                name: 'test_bench.py::test_fast',
                value: 1000,
                unit: 'iter/sec',
                range: 'stddev: 0.5',
                extra: 'mean: 2 msec\nrounds: 10',
            },
        ]);
    });

    it('returns only the benchmarks when use-commit-info is off', () => {
        const result = extractPytestResult(buildOutput(), off);
        A.deepEqual(Object.keys(result), ['benches']);
    });

    it('returns the commit id and the run time when use-commit-info is on', () => {
        const result = extractPytestResult(buildOutput(), on);
        A.equal(result.benchmarkCommit, id);
        A.equal(result.date, time);
        A.equal(result.benches.length, 1);
    });

    it('lowercases the commit id', () => {
        A.equal(extractPytestResult(buildOutput({ commit_info: { id: id.toUpperCase() } }), on).benchmarkCommit, id);
    });

    it.each([
        ['missing', { commit_info: undefined }],
        ['null', { commit_info: null }],
        ['without an id', { commit_info: {} }],
        ['a placeholder', { commit_info: { id: 'unversioned' } }],
        ['a short id', { commit_info: { id: id.slice(0, 7) } }],
    ])('returns no commit id when commit_info is %s', (_, fields) => {
        const result = extractPytestResult(buildOutput(fields), on);
        A.equal(result.benchmarkCommit, undefined);
        A.equal(result.date, time);
    });

    it.each([
        ['missing', { datetime: undefined }],
        ['not a time', { datetime: 'yesterday' }],
        ['not a calendar date', { datetime: '2019-02-30T02:22:16Z' }],
    ])('returns no date when datetime is %s', (_, fields) => {
        const result = extractPytestResult(buildOutput(fields), on);
        A.equal(result.date, undefined);
        A.equal(result.benchmarkCommit, id);
    });

    it('raises an error when the output is not JSON', () => {
        A.throws(() => extractPytestResult('not json', on), /^Error: Output file for 'pytest' must be JSON file/);
    });
});
