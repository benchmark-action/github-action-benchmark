import * as os from 'os';
import * as path from 'path';
import { promises as fs } from 'fs';
import * as cheerio from 'cheerio';
import markdownit from 'markdown-it';
import rimraf from 'rimraf';
import * as core from '@actions/core';
import { Config } from '../src/config';
import { Benchmark } from '../src/extract';
import { addIndexHtmlIfNeeded, DataJson, writeBenchmark } from '../src/write';
import { DEFAULT_INDEX_HTML } from '../src/default_index_html';
import { expect } from '@jest/globals';
import { FakedOctokit, fakedRepos } from './fakedOctokit';
import { wrapBodyWithBenchmarkTags } from '../src/comment/benchmarkCommentTags';

const ok: (x: any, msg?: string) => asserts x = (x, msg) => {
    try {
        expect(x).toBeTruthy();
    } catch (err) {
        if (msg) {
            throw Error(msg);
        }
        throw err;
    }
};

type GitFunc = 'cmd' | 'push' | 'pull' | 'fetch' | 'clone';
class GitSpy {
    history: [GitFunc, unknown[]][];
    pushFailure: null | string;
    pushFailureCount: number;

    constructor() {
        this.history = [];
        this.pushFailure = null;
        this.pushFailureCount = 0;
    }

    call(func: GitFunc, args: unknown[]) {
        this.history.push([func, args]);
    }

    clear() {
        this.history = [];
        this.pushFailure = null;
        this.pushFailureCount = 0;
    }

    mayFailPush() {
        if (this.pushFailure !== null && this.pushFailureCount > 0) {
            --this.pushFailureCount;
            throw new Error(this.pushFailure);
        }
    }
}
const gitSpy = new GitSpy();
const rmRFSpy: string[] = [];

interface RepositoryPayloadSubset {
    private: boolean;
    html_url: string;
}

const gitHubContext = {
    repo: {
        repo: 'repo',
        owner: 'user',
    },
    payload: {
        repository: {
            private: false,
            html_url: 'https://github.com/user/repo',
        } as RepositoryPayloadSubset | null,
    },
    workflow: 'Workflow name',
};

jest.mock('@actions/core', () => ({
    debug: () => {
        /* do nothing */
    },
    warning: jest.fn(),
    notice: jest.fn(),
}));
jest.mock('@actions/github', () => ({
    get context() {
        return gitHubContext;
    },
    getOctokit(token: string) {
        return new FakedOctokit(token);
    },
}));
jest.mock('../src/git', () => ({
    ...jest.requireActual('../src/git'),
    async cmd(...args: unknown[]) {
        gitSpy.call('cmd', args);
        return '';
    },
    async push(...args: unknown[]) {
        gitSpy.call('push', args);
        gitSpy.mayFailPush(); // For testing retry
        return '';
    },
    async pull(...args: unknown[]) {
        gitSpy.call('pull', args);
        return '';
    },
    async fetch(...args: unknown[]) {
        gitSpy.call('fetch', args);
        return '';
    },
    async clone(...args: unknown[]) {
        gitSpy.call('clone', args);
        return '';
    },
}));
jest.mock('@actions/io', () => ({
    ...jest.requireActual('@actions/io'),
    async rmRF(inputPath: string) {
        rmRFSpy.push(inputPath); // Record only; do not delete test fixtures on rollback
    },
}));

describe.each(['https://github.com', 'https://github.enterprise.corp'])('writeBenchmark() - %s', function (serverUrl) {
    const savedCwd = process.cwd();

    beforeAll(function () {
        process.chdir(path.join(__dirname, 'data', 'write'));
    });

    afterAll(function () {
        jest.unmock('@actions/core');
        jest.unmock('@actions/github');
        jest.unmock('../src/git');
        jest.unmock('@actions/io');
        process.chdir(savedCwd);
    });

    afterEach(function () {
        fakedRepos.clear();
    });

    // Utilities for test data
    const lastUpdate = Date.now() - 10000;
    const user = {
        email: 'dummy@example.com',
        name: 'User',
        username: 'user',
    };
    const repoUrl = `${serverUrl}/user/repo`;

    function commit(id = 'commit id', message = 'dummy message', u = user) {
        return {
            author: u,
            committer: u,
            distinct: false,
            id,
            message,
            timestamp: 'dummy stamp',
            tree_id: 'dummy tree id',
            url: `${serverUrl}/user/repo/commit/` + id,
        };
    }

    function bench(name: string, value: number, range = '± 20', unit = 'ns/iter') {
        return {
            name,
            range,
            unit,
            value,
        };
    }

    describe('with external json file', function () {
        const dataJson = 'data.json';
        const defaultCfg: Config = {
            name: 'Test benchmark',
            tool: 'cargo',
            outputFilePath: 'dummy', // Should not affect
            ghPagesBranch: 'dummy', // Should not affect
            ghRepository: undefined,
            benchmarkDataDirPath: 'dummy', // Should not affect
            githubToken: undefined,
            autoPush: false,
            skipFetchGhPages: false, // Should not affect
            summaryAlways: false,
            commentAlways: false,
            saveDataFile: true,
            commentOnAlert: false,
            alertThreshold: 2.0,
            failOnAlert: true,
            alertCommentCcUsers: ['@user'],
            externalDataJsonPath: dataJson,
            maxItemsInChart: null,
            failThreshold: 2.0,
            ref: undefined,
            benchmarkCommit: undefined,
            toolOptions: { go: { forcePackageSuffix: false }, pytest: { useCommitInfo: false } },
        };

        const savedRepository = {
            private: false,
            html_url: `${serverUrl}/user/repo`,
        } as RepositoryPayloadSubset | null;

        afterEach(async function () {
            try {
                await fs.unlink(dataJson);
            } catch (_) {
                // Ignore
            }
            gitHubContext.payload.repository = savedRepository;
        });

        const md2html = markdownit();

        const normalCases: Array<{
            it: string;
            config: Config;
            data: DataJson | null;
            added: Benchmark;
            expectedAdded?: Benchmark;
            error?: string[];
            commitComment?: string;
            expectedComment?: string[];
            repoPayload?: null | RepositoryPayloadSubset;
            gitServerUrl?: string;
        }> = [
            {
                it: 'appends new result to existing data',
                config: defaultCfg,
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'cargo',
                                benches: [bench('bench_fib_10', 100)],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'cargo',
                    benches: [bench('bench_fib_10', 135)],
                },
                gitServerUrl: serverUrl,
            },
            {
                it: 'appends new result to existing data with normalized units - new unit smaller',
                config: { ...defaultCfg, tool: 'catch2' },
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'catch2',
                                benches: [bench('bench_fib_10', 1.012, '± 0.02', 'ms')],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'catch2',
                    benches: [bench('bench_fib_10', 990, '± 20', 'us')],
                },
                expectedAdded: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'catch2',
                    benches: [bench('bench_fib_10', 0.99, '± 0.02', 'ms')],
                },
                gitServerUrl: serverUrl,
            },
            {
                it: 'appends new result to existing data with normalized units - new unit larger',
                config: { ...defaultCfg, tool: 'catch2' },
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'catch2',
                                benches: [bench('bench_fib_10', 990, '± 20', 'us')],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'catch2',
                    benches: [bench('bench_fib_10', 1.012, '± 0.02', 'ms')],
                },
                expectedAdded: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'catch2',
                    benches: [bench('bench_fib_10', 1012, '± 20', 'us')],
                },
                gitServerUrl: serverUrl,
            },
            {
                it: 'creates new data file',
                config: defaultCfg,
                data: null,
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'cargo',
                    benches: [bench('bench_fib_10', 135)],
                },
            },
            {
                it: 'creates new result suite to existing data file',
                config: defaultCfg,
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Other benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'cargo',
                                benches: [bench('bench_fib_10', 10)],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'cargo',
                    benches: [bench('bench_fib_10', 135)],
                },
            },
            {
                it: 'appends new result to existing multiple benchmarks data',
                config: defaultCfg,
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'pytest',
                                benches: [bench('bench_fib_10', 100), bench('bench_fib_20', 900)],
                            },
                        ],
                        'Other benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'cargo',
                                benches: [bench('bench_fib_10', 10)],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'pytest',
                    benches: [bench('bench_fib_10', 135), bench('bench_fib_20', 1.1, '± 0.02', 'us/iter')],
                },
                expectedAdded: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'pytest',
                    benches: [bench('bench_fib_10', 135), bench('bench_fib_20', 1100, '± 20')],
                },
            },
            {
                it: 'raises an alert when exceeding threshold 2.0',
                config: defaultCfg,
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'go',
                                benches: [bench('bench_fib_10', 100), bench('bench_fib_20', 10000)],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'go',
                    benches: [bench('bench_fib_10', 210), bench('bench_fib_20', 25000)], // Exceeds 2.0 threshold
                },
                error: [
                    "# Performance Report for **'Test benchmark'**",
                    '',
                    'Benchmark result(s) exceed the regression ratio of 2.',
                    '',
                    'Previous commit: prev commit id',
                    'Current commit: current commit id',
                    '',
                    '### :snail: The following benchmarks show regressions:',
                    '',
                    '| Benchmark suite | Current | Previous | Ratio |',
                    '|-|-|-|-|',
                    '| `bench_fib_10` | `210` ns/iter (`± 20`) | `100` ns/iter (`± 20`) | `2.10` |',
                    '| `bench_fib_20` | `25000` ns/iter (`± 20`) | `10000` ns/iter (`± 20`) | `2.50` |',
                    '',
                    `This comment was automatically generated by [workflow](${serverUrl}/user/repo/actions?query=workflow%3AWorkflow%20name) using [github-action-benchmark](https://github.com/marketplace/actions/continuous-benchmark).`,
                    '',
                    'CC: @user',
                ],
            },
            {
                it: 'raises an alert when exceeding threshold 2.0 - different units',
                config: defaultCfg,
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'go',
                                benches: [bench('bench_fib_10', 100), bench('bench_fib_20', 900)],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'go',
                    benches: [
                        bench('bench_fib_10', 0.21, '± 0.02', 'us/iter'),
                        bench('bench_fib_20', 2.25, '± 0.02', 'us/iter'),
                    ], // Exceeds 2.0 threshold
                },
                expectedAdded: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'go',
                    benches: [bench('bench_fib_10', 210), bench('bench_fib_20', 2250)], // Exceeds 2.0 threshold
                },
                error: [
                    "# Performance Report for **'Test benchmark'**",
                    '',
                    'Benchmark result(s) exceed the regression ratio of 2.',
                    '',
                    'Previous commit: prev commit id',
                    'Current commit: current commit id',
                    '',
                    '### :snail: The following benchmarks show regressions:',
                    '',
                    '| Benchmark suite | Current | Previous | Ratio |',
                    '|-|-|-|-|',
                    '| `bench_fib_10` | `210` ns/iter (`± 20`) | `100` ns/iter (`± 20`) | `2.10` |',
                    '| `bench_fib_20` | `2250` ns/iter (`± 20`) | `900` ns/iter (`± 20`) | `2.50` |',
                    '',
                    `This comment was automatically generated by [workflow](${serverUrl}/user/repo/actions?query=workflow%3AWorkflow%20name) using [github-action-benchmark](https://github.com/marketplace/actions/continuous-benchmark).`,
                    '',
                    'CC: @user',
                ],
            },
            {
                it: 'raises an alert with tool whose result value is bigger-is-better',
                config: defaultCfg,
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'benchmarkjs',
                                benches: [bench('benchFib10', 100, '+-20', 'ops/sec')],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'benchmarkjs',
                    benches: [bench('benchFib10', 20, '+-20', 'ops/sec')], // ops/sec so bigger is better
                },
                error: [
                    "# Performance Report for **'Test benchmark'**",
                    '',
                    'Benchmark result(s) exceed the regression ratio of 2.',
                    '',
                    'Previous commit: prev commit id',
                    'Current commit: current commit id',
                    '',
                    '### :snail: The following benchmarks show regressions:',
                    '',
                    '| Benchmark suite | Current | Previous | Ratio |',
                    '|-|-|-|-|',
                    '| `benchFib10` | `20` ops/sec (`+-20`) | `100` ops/sec (`+-20`) | `5` |',
                    '',
                    `This comment was automatically generated by [workflow](${serverUrl}/user/repo/actions?query=workflow%3AWorkflow%20name) using [github-action-benchmark](https://github.com/marketplace/actions/continuous-benchmark).`,
                    '',
                    'CC: @user',
                ],
            },
            {
                it: 'raises an alert when a JMH throughput (ops/s) benchmark drops',
                config: defaultCfg,
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'jmh',
                                benches: [bench('throughput', 100, '± 20', 'ops/s')],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'jmh',
                    benches: [bench('throughput', 40, '± 20', 'ops/s')],
                },
                error: [
                    '# :warning: **Performance Alert** :warning:',
                    '',
                    "Possible performance regression was detected for benchmark **'Test benchmark'**.",
                    'Benchmark result of this commit is worse than the previous benchmark result exceeding threshold `2`.',
                    '',
                    '| Benchmark suite | Current: current commit id | Previous: prev commit id | Ratio |',
                    '|-|-|-|-|',
                    '| `throughput` | `40` ops/s (`± 20`) | `100` ops/s (`± 20`) | `2.50` |',
                    '',
                    `This comment was automatically generated by [workflow](${serverUrl}/user/repo/actions?query=workflow%3AWorkflow%20name) using [github-action-benchmark](https://github.com/marketplace/actions/continuous-benchmark).`,
                    '',
                    'CC: @user',
                ],
            },
            {
                it: 'does not raise an alert when a JMH throughput (ops/s) benchmark improves',
                config: defaultCfg,
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'jmh',
                                benches: [bench('throughput', 1969458551, '± 20', 'ops/s')],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'jmh',
                    benches: [bench('throughput', 4084543212, '± 20', 'ops/s')],
                },
            },
            {
                it: 'raises an alert when a JMH time (ns/op) benchmark gets slower',
                config: defaultCfg,
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'jmh',
                                benches: [bench('averageTime', 100, '± 20', 'ns/op')],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'jmh',
                    benches: [bench('averageTime', 210, '± 20', 'ns/op')],
                },
                error: [
                    '# :warning: **Performance Alert** :warning:',
                    '',
                    "Possible performance regression was detected for benchmark **'Test benchmark'**.",
                    'Benchmark result of this commit is worse than the previous benchmark result exceeding threshold `2`.',
                    '',
                    '| Benchmark suite | Current: current commit id | Previous: prev commit id | Ratio |',
                    '|-|-|-|-|',
                    '| `averageTime` | `210` ns/op (`± 20`) | `100` ns/op (`± 20`) | `2.10` |',
                    '',
                    `This comment was automatically generated by [workflow](${serverUrl}/user/repo/actions?query=workflow%3AWorkflow%20name) using [github-action-benchmark](https://github.com/marketplace/actions/continuous-benchmark).`,
                    '',
                    'CC: @user',
                ],
            },
            {
                it: 'does not raise an alert when a JMH time (ns/op) benchmark gets faster',
                config: defaultCfg,
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'jmh',
                                benches: [bench('averageTime', 210, '± 20', 'ns/op')],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'jmh',
                    benches: [bench('averageTime', 100, '± 20', 'ns/op')],
                },
            },
            {
                it: 'picks the alert direction per result when a JMH suite mixes throughput and time benchmarks',
                config: defaultCfg,
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'jmh',
                                benches: [
                                    bench('throughput', 100, '± 20', 'ops/ms'),
                                    bench('throughputFaster', 100, '± 20', 'ops/s'),
                                    bench('averageTime', 100, '± 20', 'ms/op'),
                                    bench('averageTimeFaster', 100, '± 20', 'us/op'),
                                ],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'jmh',
                    benches: [
                        bench('throughput', 20, '± 20', 'ops/ms'),
                        bench('throughputFaster', 500, '± 20', 'ops/s'),
                        bench('averageTime', 300, '± 20', 'ms/op'),
                        bench('averageTimeFaster', 20, '± 20', 'us/op'),
                    ],
                },
                error: [
                    '# :warning: **Performance Alert** :warning:',
                    '',
                    "Possible performance regression was detected for benchmark **'Test benchmark'**.",
                    'Benchmark result of this commit is worse than the previous benchmark result exceeding threshold `2`.',
                    '',
                    '| Benchmark suite | Current: current commit id | Previous: prev commit id | Ratio |',
                    '|-|-|-|-|',
                    '| `throughput` | `20` ops/ms (`± 20`) | `100` ops/ms (`± 20`) | `5` |',
                    '| `averageTime` | `300` ms/op (`± 20`) | `100` ms/op (`± 20`) | `3` |',
                    '',
                    `This comment was automatically generated by [workflow](${serverUrl}/user/repo/actions?query=workflow%3AWorkflow%20name) using [github-action-benchmark](https://github.com/marketplace/actions/continuous-benchmark).`,
                    '',
                    'CC: @user',
                ],
            },
            {
                it: 'raises an alert when a Go MB/s benchmark drops',
                config: defaultCfg,
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'go',
                                benches: [bench('BenchmarkCopy - MB/s', 200, '± 20', 'MB/s')],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'go',
                    benches: [bench('BenchmarkCopy - MB/s', 80, '± 20', 'MB/s')],
                },
                error: [
                    '# :warning: **Performance Alert** :warning:',
                    '',
                    "Possible performance regression was detected for benchmark **'Test benchmark'**.",
                    'Benchmark result of this commit is worse than the previous benchmark result exceeding threshold `2`.',
                    '',
                    '| Benchmark suite | Current: current commit id | Previous: prev commit id | Ratio |',
                    '|-|-|-|-|',
                    '| `BenchmarkCopy - MB/s` | `80` MB/s (`± 20`) | `200` MB/s (`± 20`) | `2.50` |',
                    '',
                    `This comment was automatically generated by [workflow](${serverUrl}/user/repo/actions?query=workflow%3AWorkflow%20name) using [github-action-benchmark](https://github.com/marketplace/actions/continuous-benchmark).`,
                    '',
                    'CC: @user',
                ],
            },
            {
                it: 'does not raise an alert when a Go MB/s benchmark improves',
                config: defaultCfg,
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'go',
                                benches: [bench('BenchmarkCopy - MB/s', 80, '± 20', 'MB/s')],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'go',
                    benches: [bench('BenchmarkCopy - MB/s', 200, '± 20', 'MB/s')],
                },
            },
            {
                it: 'raises an alert when a Go ns/op benchmark gets slower',
                config: defaultCfg,
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'go',
                                benches: [bench('BenchmarkCopy', 100, '± 20', 'ns/op')],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'go',
                    benches: [bench('BenchmarkCopy', 210, '± 20', 'ns/op')],
                },
                error: [
                    '# :warning: **Performance Alert** :warning:',
                    '',
                    "Possible performance regression was detected for benchmark **'Test benchmark'**.",
                    'Benchmark result of this commit is worse than the previous benchmark result exceeding threshold `2`.',
                    '',
                    '| Benchmark suite | Current: current commit id | Previous: prev commit id | Ratio |',
                    '|-|-|-|-|',
                    '| `BenchmarkCopy` | `210` ns/op (`± 20`) | `100` ns/op (`± 20`) | `2.10` |',
                    '',
                    `This comment was automatically generated by [workflow](${serverUrl}/user/repo/actions?query=workflow%3AWorkflow%20name) using [github-action-benchmark](https://github.com/marketplace/actions/continuous-benchmark).`,
                    '',
                    'CC: @user',
                ],
            },
            {
                it: 'keeps the Go default direction for a B/op benchmark',
                config: defaultCfg,
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'go',
                                benches: [bench('BenchmarkCopy - B/op', 100, '± 20', 'B/op')],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'go',
                    benches: [bench('BenchmarkCopy - B/op', 210, '± 20', 'B/op')],
                },
                error: [
                    '# :warning: **Performance Alert** :warning:',
                    '',
                    "Possible performance regression was detected for benchmark **'Test benchmark'**.",
                    'Benchmark result of this commit is worse than the previous benchmark result exceeding threshold `2`.',
                    '',
                    '| Benchmark suite | Current: current commit id | Previous: prev commit id | Ratio |',
                    '|-|-|-|-|',
                    '| `BenchmarkCopy - B/op` | `210` B/op (`± 20`) | `100` B/op (`± 20`) | `2.10` |',
                    '',
                    `This comment was automatically generated by [workflow](${serverUrl}/user/repo/actions?query=workflow%3AWorkflow%20name) using [github-action-benchmark](https://github.com/marketplace/actions/continuous-benchmark).`,
                    '',
                    'CC: @user',
                ],
            },
            {
                it: 'raises an alert when a pytest iter/sec benchmark drops',
                config: defaultCfg,
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'pytest',
                                benches: [bench('bench_fib_10', 100, '± 20', 'iter/sec')],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'pytest',
                    benches: [bench('bench_fib_10', 40, '± 20', 'iter/sec')],
                },
                error: [
                    '# :warning: **Performance Alert** :warning:',
                    '',
                    "Possible performance regression was detected for benchmark **'Test benchmark'**.",
                    'Benchmark result of this commit is worse than the previous benchmark result exceeding threshold `2`.',
                    '',
                    '| Benchmark suite | Current: current commit id | Previous: prev commit id | Ratio |',
                    '|-|-|-|-|',
                    '| `bench_fib_10` | `40` iter/sec (`± 20`) | `100` iter/sec (`± 20`) | `2.50` |',
                    '',
                    `This comment was automatically generated by [workflow](${serverUrl}/user/repo/actions?query=workflow%3AWorkflow%20name) using [github-action-benchmark](https://github.com/marketplace/actions/continuous-benchmark).`,
                    '',
                    'CC: @user',
                ],
            },
            {
                it: 'does not raise an alert when a pytest iter/sec benchmark improves',
                config: defaultCfg,
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'pytest',
                                benches: [bench('bench_fib_10', 40, '± 20', 'iter/sec')],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'pytest',
                    benches: [bench('bench_fib_10', 100, '± 20', 'iter/sec')],
                },
            },
            {
                it: 'raises an alert without benchmark name with default benchmark name',
                config: { ...defaultCfg, name: 'Benchmark' },
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        Benchmark: [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'cargo',
                                benches: [bench('bench_fib_10', 100)],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'cargo',
                    benches: [bench('bench_fib_10', 210)], // Exceeds 2.0 threshold
                },
                error: [
                    '# Performance Report',
                    '',
                    'Benchmark result(s) exceed the regression ratio of 2.',
                    '',
                    'Previous commit: prev commit id',
                    'Current commit: current commit id',
                    '',
                    '### :snail: The following benchmarks show regressions:',
                    '',
                    '| Benchmark suite | Current | Previous | Ratio |',
                    '|-|-|-|-|',
                    '| `bench_fib_10` | `210` ns/iter (`± 20`) | `100` ns/iter (`± 20`) | `2.10` |',
                    '',
                    `This comment was automatically generated by [workflow](${serverUrl}/user/repo/actions?query=workflow%3AWorkflow%20name) using [github-action-benchmark](https://github.com/marketplace/actions/continuous-benchmark).`,
                    '',
                    'CC: @user',
                ],
            },
            {
                it: 'raises an alert without CC names',
                config: { ...defaultCfg, alertCommentCcUsers: [] },
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'googlecpp',
                                benches: [bench('bench_fib_10', 100)],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'googlecpp',
                    benches: [bench('bench_fib_10', 210)], // Exceeds 2.0 threshold
                },
                error: [
                    "# Performance Report for **'Test benchmark'**",
                    '',
                    'Benchmark result(s) exceed the regression ratio of 2.',
                    '',
                    'Previous commit: prev commit id',
                    'Current commit: current commit id',
                    '',
                    '### :snail: The following benchmarks show regressions:',
                    '',
                    '| Benchmark suite | Current | Previous | Ratio |',
                    '|-|-|-|-|',
                    '| `bench_fib_10` | `210` ns/iter (`± 20`) | `100` ns/iter (`± 20`) | `2.10` |',
                    '',
                    `This comment was automatically generated by [workflow](${serverUrl}/user/repo/actions?query=workflow%3AWorkflow%20name) using [github-action-benchmark](https://github.com/marketplace/actions/continuous-benchmark).`,
                ],
            },
            {
                it: 'sends commit comment on alert with GitHub API',
                config: { ...defaultCfg, commentOnAlert: true, githubToken: 'dummy token' },
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'cargo',
                                benches: [bench('bench_fib_10', 100)],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'cargo',
                    benches: [bench('bench_fib_10', 210)], // Exceeds 2.0 threshold
                },
                commitComment: 'Comment was generated at https://dummy-comment-url',
            },
            {
                it: 'does not raise an alert when both comment-on-alert and fail-on-alert are disabled',
                config: { ...defaultCfg, commentOnAlert: false, failOnAlert: false },
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'cargo',
                                benches: [bench('bench_fib_10', 100)],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'cargo',
                    benches: [bench('bench_fib_10', 210)], // Exceeds 2.0 threshold
                },
                error: undefined,
                commitComment: undefined,
            },
            {
                it: 'ignores other bench case on detecting alerts',
                config: defaultCfg,
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'cargo',
                                benches: [bench('another_bench', 100)],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'cargo',
                    benches: [bench('bench_fib_10', 210)], // Exceeds 2.0 threshold
                },
                error: undefined,
                commitComment: undefined,
            },
            {
                it: 'throws an error when GitHub token is not set (though this case should not happen in favor of validation)',
                config: { ...defaultCfg, commentOnAlert: true },
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'cargo',
                                benches: [bench('bench_fib_10', 100)],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'cargo',
                    benches: [bench('bench_fib_10', 210)], // Exceeds 2.0 threshold
                },
                error: ["'comment-on-alert' input is set but 'github-token' input is not set"],
                commitComment: undefined,
            },
            {
                it: 'truncates data items if it exceeds max-items-in-chart',
                config: { ...defaultCfg, maxItemsInChart: 1 },
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'go',
                                benches: [bench('bench_fib_10', 100), bench('bench_fib_20', 10000)],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'go',
                    benches: [bench('bench_fib_10', 210), bench('bench_fib_20', 25000)], // Exceeds 2.0 threshold
                },
                // Though first item is truncated due to maxItemsInChart, alert still can be raised since previous data
                // is obtained before truncating an array of data items.
                error: [
                    "# Performance Report for **'Test benchmark'**",
                    '',
                    'Benchmark result(s) exceed the regression ratio of 2.',
                    '',
                    'Previous commit: prev commit id',
                    'Current commit: current commit id',
                    '',
                    '### :snail: The following benchmarks show regressions:',
                    '',
                    '| Benchmark suite | Current | Previous | Ratio |',
                    '|-|-|-|-|',
                    '| `bench_fib_10` | `210` ns/iter (`± 20`) | `100` ns/iter (`± 20`) | `2.10` |',
                    '| `bench_fib_20` | `25000` ns/iter (`± 20`) | `10000` ns/iter (`± 20`) | `2.50` |',
                    '',
                    `This comment was automatically generated by [workflow](${serverUrl}/user/repo/actions?query=workflow%3AWorkflow%20name) using [github-action-benchmark](https://github.com/marketplace/actions/continuous-benchmark).`,
                    '',
                    'CC: @user',
                ],
            },
            {
                it: 'adds improvements to table',
                config: { ...defaultCfg, maxItemsInChart: 1 },
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'go',
                                benches: [bench('bench_fib_10', 100), bench('bench_fib_20', 100)],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'go',
                    benches: [bench('bench_fib_10', 300), bench('bench_fib_20', 30)], // Exceeds 2.0 threshold
                },
                // Though first item is truncated due to maxItemsInChart, alert still can be raised since previous data
                // is obtained before truncating an array of data items.
                error: [
                    "# Performance Report for **'Test benchmark'**",
                    '',
                    'Benchmark result(s) exceed the regression ratio of 2 or show improvements of more than 2x.',
                    '',
                    'Previous commit: prev commit id',
                    'Current commit: current commit id',
                    '',
                    '### :snail: The following benchmarks show regressions:',
                    '',
                    '| Benchmark suite | Current | Previous | Ratio |',
                    '|-|-|-|-|',
                    '| `bench_fib_10` | `300` ns/iter (`± 20`) | `100` ns/iter (`± 20`) | `3` |',
                    '',
                    '### :rocket: The following benchmarks show improvements:',
                    '',
                    '| Benchmark suite | Current | Previous | Ratio |',
                    '|-|-|-|-|',
                    '| `bench_fib_20` | `30` ns/iter (`± 20`) | `100` ns/iter (`± 20`) | `0.30` |',
                    '',
                    `This comment was automatically generated by [workflow](${serverUrl}/user/repo/actions?query=workflow%3AWorkflow%20name) using [github-action-benchmark](https://github.com/marketplace/actions/continuous-benchmark).`,
                    '',
                    'CC: @user',
                ],
            },
            {
                it: 'describes only the improvement threshold for an improvement-only report',
                config: { ...defaultCfg, commentOnAlert: true, githubToken: 'dummy token' },
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'go',
                                benches: [bench('bench_fib_10', 100)],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'go',
                    benches: [bench('bench_fib_10', 30)],
                },
                expectedComment: [
                    "# Performance Report for **'Test benchmark'**",
                    '',
                    'Benchmark result(s) show improvements of more than 2x.',
                    '',
                    'Previous commit: prev commit id',
                    'Current commit: current commit id',
                    '',
                    '### :rocket: The following benchmarks show improvements:',
                    '',
                    '| Benchmark suite | Current | Previous | Ratio |',
                    '|-|-|-|-|',
                    '| `bench_fib_10` | `30` ns/iter (`± 20`) | `100` ns/iter (`± 20`) | `0.30` |',
                    '',
                    `This comment was automatically generated by [workflow](${serverUrl}/user/repo/actions?query=workflow%3AWorkflow%20name) using [github-action-benchmark](https://github.com/marketplace/actions/continuous-benchmark).`,
                    '',
                    'CC: @user',
                ],
            },
            {
                it: 'changes title when threshold is zero which means comment always happens',
                config: { ...defaultCfg, alertThreshold: 0, failThreshold: 0 },
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'benchmarkjs',
                                benches: [bench('benchFib10', 100, '+-20', 'ops/sec')],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'benchmarkjs',
                    benches: [bench('benchFib10', 100, '+-20', 'ops/sec')],
                },
                error: [
                    '# Performance Report',
                    '',
                    "For benchmark **'Test benchmark'**.",
                    '',
                    'Previous commit: prev commit id',
                    'Current commit: current commit id',
                    '',
                    '| Benchmark suite | Current | Previous | Ratio |',
                    '|-|-|-|-|',
                    '| `benchFib10` | `100` ops/sec (`+-20`) | `100` ops/sec (`+-20`) | `1` |',
                    '',
                    `This comment was automatically generated by [workflow](${serverUrl}/user/repo/actions?query=workflow%3AWorkflow%20name) using [github-action-benchmark](https://github.com/marketplace/actions/continuous-benchmark).`,
                    '',
                    'CC: @user',
                ],
            },
            {
                it: 'raises an alert with different failure threshold from alert threshold',
                config: { ...defaultCfg, failThreshold: 3 },
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'go',
                                benches: [bench('bench_fib_10', 100)],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'go',
                    benches: [bench('bench_fib_10', 350)], // Exceeds 3.0 failure threshold
                },
                error: [
                    '1 of 1 alerts exceeded the failure threshold `3` specified by fail-threshold input:',
                    '',
                    "# Performance Report for **'Test benchmark'**",
                    '',
                    'Benchmark result(s) exceed the regression ratio of 2.',
                    '',
                    'Previous commit: prev commit id',
                    'Current commit: current commit id',
                    '',
                    '### :snail: The following benchmarks show regressions:',
                    '',
                    '| Benchmark suite | Current | Previous | Ratio |',
                    '|-|-|-|-|',
                    '| `bench_fib_10` | `350` ns/iter (`± 20`) | `100` ns/iter (`± 20`) | `3.50` |',
                    '',
                    `This comment was automatically generated by [workflow](${serverUrl}/user/repo/actions?query=workflow%3AWorkflow%20name) using [github-action-benchmark](https://github.com/marketplace/actions/continuous-benchmark).`,
                    '',
                    'CC: @user',
                ],
            },
            {
                it: 'does not raise an alert when not exceeding failure threshold',
                config: { ...defaultCfg, failThreshold: 3 },
                data: {
                    lastUpdate,
                    repoUrl,
                    entries: {
                        'Test benchmark': [
                            {
                                commit: commit('prev commit id'),
                                date: lastUpdate - 1000,
                                tool: 'go',
                                benches: [bench('bench_fib_10', 100)],
                            },
                        ],
                    },
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'go',
                    benches: [bench('bench_fib_10', 210)], // Exceeds 2.0 threshold
                },
                error: undefined,
            },
        ];

        it('reports a missing external JSON file as a notice, not a warning', async function () {
            jest.mocked(core.notice).mockClear();
            jest.mocked(core.warning).mockClear();
            gitHubContext.payload.repository = savedRepository;

            await writeBenchmark(
                { commit: commit('current commit id'), date: lastUpdate, tool: 'cargo', benches: [bench('b', 1)] },
                defaultCfg,
            );

            expect(core.notice).toHaveBeenCalledTimes(1);
            expect(jest.mocked(core.notice).mock.calls[0][0]).toContain(`No benchmark data found at ${dataJson}`);
            expect(core.warning).not.toHaveBeenCalled();
        });

        it('reports a malformed external JSON file as a warning, not a notice', async function () {
            jest.mocked(core.notice).mockClear();
            jest.mocked(core.warning).mockClear();
            gitHubContext.payload.repository = savedRepository;
            await fs.writeFile(dataJson, '{not json', 'utf8');

            await writeBenchmark(
                { commit: commit('current commit id'), date: lastUpdate, tool: 'cargo', benches: [bench('b', 1)] },
                defaultCfg,
            );

            expect(core.warning).toHaveBeenCalledTimes(1);
            expect(core.notice).not.toHaveBeenCalled();
        });

        it.each(normalCases)('$it', async function (t) {
            const { data, added, config, repoPayload, error, commitComment, expectedComment } = t;
            const expectedAdded = t.expectedAdded ?? added;

            gitHubContext.payload.repository = {
                private: false,
                html_url: `${serverUrl}/user/repo`,
            } as RepositoryPayloadSubset | null;

            if (repoPayload !== undefined) {
                gitHubContext.payload.repository = repoPayload;
            }
            if (data !== null) {
                await fs.writeFile(dataJson, JSON.stringify(data), 'utf8');
            }

            let caughtError: Error | null = null;
            try {
                await writeBenchmark(added, config);
            } catch (err: any) {
                if (!error && !commitComment) {
                    throw err;
                }
                caughtError = err;
            }

            const json: DataJson = JSON.parse(await fs.readFile(dataJson, 'utf8'));

            expect('number').toEqual(typeof json.lastUpdate);
            expect(json.entries[config.name]).toBeTruthy();
            const len = json.entries[config.name].length;
            ok(len > 0);
            expect(expectedAdded).toEqual(json.entries[config.name][len - 1]); // Check the last item is the newest

            if (data === null) {
                expect(Object.keys(json.entries)).toEqual([config.name]);
                expect(len).toEqual(1);
            }

            if (data !== null) {
                ok(json.lastUpdate > data.lastUpdate);
                expect(data.repoUrl).toEqual(json.repoUrl);
                for (const name of Object.keys(data.entries)) {
                    const entries = data.entries[name];
                    if (name === config.name) {
                        if (config.maxItemsInChart === null || len < config.maxItemsInChart) {
                            expect(entries.length + 1).toEqual(len);
                            // Check benchmark data except for the last appended one are not modified
                            expect(entries).toEqual(json.entries[name].slice(0, -1));
                        } else {
                            // When data items were truncated due to max-items-in-chart
                            expect(entries.length).toEqual(len); // The Number of items did not change because the first item was shifted
                            expect(entries.slice(1)).toEqual(json.entries[name].slice(0, -1));
                        }
                    } else {
                        expect(entries).toEqual(json.entries[name]); // eq(json.entries[name], entries, name);
                    }
                }
            }

            if (error) {
                ok(caughtError);
                const expected = error.join('\n');
                expect(caughtError.message).toEqual(expected);
            }

            if (expectedComment !== undefined) {
                const expectedMessage = wrapBodyWithBenchmarkTags('Test benchmark Alert', expectedComment.join('\n'));
                expect(fakedRepos.lastCall().body).toEqual(expectedMessage);
            }

            if (commitComment !== undefined) {
                ok(caughtError);
                // Last line is appended only for failure message
                const messageLines = caughtError.message.split('\n');
                ok(messageLines.length > 0);
                const expectedMessage = wrapBodyWithBenchmarkTags(
                    'Test benchmark Alert',
                    messageLines.slice(0, -1).join('\n'),
                );
                ok(fakedRepos.spyOpts.length > 0, `len: ${fakedRepos.spyOpts.length}, caught: ${caughtError.message}`);
                const opts = fakedRepos.lastCall();
                expect('user').toEqual(opts.owner);
                expect('repo').toEqual(opts.repo);
                expect('current commit id').toEqual(opts.commit_sha);
                expect(expectedMessage).toEqual(opts.body);
                const commentLine = messageLines[messageLines.length - 1];
                expect(commitComment).toEqual(commentLine);

                // Check the body is a correct markdown document by markdown parser
                // Validate markdown content via HTML
                // TODO: Use Markdown AST instead of DOM API
                const html = md2html.render(opts.body);
                const query = cheerio.load(html);

                const h1 = query('h1');
                expect(1).toEqual(h1.length);
                expect("Performance Report for 'Test benchmark'").toEqual(h1.text());

                const tr = query('tbody tr');
                expect(added.benches.length).toEqual(tr.length);

                const a = query('a');
                expect(2).toEqual(a.length);

                const workflowLink = a.first();
                expect('workflow').toEqual(workflowLink.text());
                const workflowUrl = workflowLink.attr('href');
                ok(workflowUrl?.startsWith(json.repoUrl), workflowUrl);

                const actionLink = a.last();
                expect('github-action-benchmark').toEqual(actionLink.text());
                expect('https://github.com/marketplace/actions/continuous-benchmark').toEqual(actionLink.attr('href'));
            }
        });
    });

    // Tests for updating GitHub Pages branch
    describe('with gh-pages branch', function () {
        beforeEach(async function () {
            (global as any).window = {}; // Fake window object on browser
        });
        afterEach(async function () {
            gitSpy.clear();
            rmRFSpy.length = 0;
            delete (global as any).window;
            for (const p of [
                path.join('data-dir', 'data.js'),
                path.join('data-dir', 'index.html'),
                'new-data-dir',
                path.join('with-index-html', 'data.js'),
                path.join('benchmark-data-repository', 'data-dir', 'data.js'),
                path.join('benchmark-data-repository', 'data-dir', 'index.html'),
                path.join('benchmark-data-repository', 'new-data-dir'),
            ]) {
                // Ignore exception
                await new Promise((resolve) => rimraf(p, resolve));
            }
        });

        async function isFile(p: string) {
            try {
                const s = await fs.stat(p);
                return s.isFile();
            } catch (_) {
                return false;
            }
        }

        async function isDir(p: string) {
            try {
                const s = await fs.stat(p);
                return s.isDirectory();
            } catch (_) {
                return false;
            }
        }

        async function loadDataJs(dataDir: string, serverUrl: string) {
            const dataJs = path.join(dataDir, 'data.js');
            if (!(await isDir(dataDir)) || !(await isFile(dataJs))) {
                return null;
            }
            let dataSource = await fs.readFile(dataJs, 'utf8');
            if (serverUrl !== 'https://github.com') {
                dataSource = dataSource.replace(/https:\/\/github.com/gm, serverUrl);
            }
            eval(dataSource);
            return (global as any).window.BENCHMARK_DATA as DataJson;
        }

        const defaultCfg: Config = {
            name: 'Test benchmark',
            tool: 'cargo',
            outputFilePath: 'dummy', // Should not affect
            ghPagesBranch: 'gh-pages',
            ghRepository: undefined,
            benchmarkDataDirPath: 'data-dir', // Should not affect
            githubToken: 'dummy token',
            autoPush: true,
            skipFetchGhPages: false, // Should not affect
            commentAlways: false,
            summaryAlways: false,
            saveDataFile: true,
            commentOnAlert: false,
            alertThreshold: 2.0,
            failOnAlert: true,
            alertCommentCcUsers: [],
            externalDataJsonPath: undefined,
            maxItemsInChart: null,
            failThreshold: 2.0,
            ref: undefined,
            benchmarkCommit: undefined,
            toolOptions: { go: { forcePackageSuffix: false }, pytest: { useCommitInfo: false } },
        };

        function gitHistory(
            cfg: {
                dir?: string;
                addIndexHtml?: boolean;
                autoPush?: boolean;
                token?: string | undefined;
                fetch?: boolean;
                skipFetch?: boolean;
            } = {},
        ): [GitFunc, unknown[]][] {
            const dir = cfg.dir ?? 'data-dir';
            const token = 'token' in cfg ? cfg.token : 'dummy token';
            const fetch = cfg.fetch ?? true;
            const addIndexHtml = cfg.addIndexHtml ?? true;
            const autoPush = cfg.autoPush ?? true;
            const skipFetch = cfg.skipFetch ?? false;
            const hist: Array<[GitFunc, unknown[]] | undefined> = [
                skipFetch ? undefined : ['fetch', [token, 'gh-pages']],
                ['cmd', [[], 'switch', 'gh-pages']],
                fetch ? ['pull', [token, 'gh-pages']] : undefined,
                ['cmd', [[], 'add', path.join(dir, 'data.js')]],
                addIndexHtml ? ['cmd', [[], 'add', path.join(dir, 'index.html')]] : undefined,
                ['cmd', [[], 'commit', '-m', 'add Test benchmark (cargo) benchmark result for current commit id']],
                autoPush ? ['push', [token, undefined, 'gh-pages', []]] : undefined,
                ['cmd', [[], 'checkout', '-']], // Return from gh-pages
            ];
            return hist.filter((x: [GitFunc, unknown[]] | undefined): x is [GitFunc, unknown[]] => x !== undefined);
        }

        const otherRepoGitArgs = [
            '--work-tree=./benchmark-data-repository',
            '--git-dir=./benchmark-data-repository/.git',
        ];

        function otherRepoGitHistory(cfg: { addIndexHtml?: boolean } = {}): [GitFunc, unknown[]][] {
            const addIndexHtml = cfg.addIndexHtml ?? true;
            const hist: Array<[GitFunc, unknown[]] | undefined> = [
                [
                    'clone',
                    [
                        'dummy token',
                        'https://github.com/user/other-repo',
                        './benchmark-data-repository',
                        [],
                        '--branch',
                        'gh-pages',
                        '--single-branch',
                        '--depth',
                        '1',
                    ],
                ],
                ['cmd', [otherRepoGitArgs, 'add', path.join('data-dir', 'data.js')]],
                addIndexHtml ? ['cmd', [otherRepoGitArgs, 'add', path.join('data-dir', 'index.html')]] : undefined,
                [
                    'cmd',
                    [
                        otherRepoGitArgs,
                        'commit',
                        '-m',
                        'add Test benchmark (cargo) benchmark result for current commit id',
                    ],
                ],
                ['push', ['dummy token', 'https://github.com/user/other-repo', 'gh-pages', otherRepoGitArgs]],
            ];
            return hist.filter((x: [GitFunc, unknown[]] | undefined): x is [GitFunc, unknown[]] => x !== undefined);
        }

        const normalCases: Array<{
            it: string;
            config: Config;
            added: Benchmark;
            gitServerUrl: string;
            gitHistory: [GitFunc, unknown[]][];
            privateRepo?: boolean;
            error?: string[];
            expectedDataBaseDirectory?: string;
        }> = [
            {
                it: 'appends new data',
                config: defaultCfg,
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'cargo',
                    benches: [bench('bench_fib_10', 135)],
                },
                gitServerUrl: serverUrl,
                gitHistory: gitHistory(),
            },
            {
                it: 'creates new data file',
                config: { ...defaultCfg, benchmarkDataDirPath: 'new-data-dir' },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'cargo',
                    benches: [bench('bench_fib_10', 135)],
                },
                gitServerUrl: serverUrl,
                gitHistory: gitHistory({ dir: 'new-data-dir' }),
            },
            {
                it: 'appends new data in other repository',
                config: {
                    ...defaultCfg,
                    ghRepository: 'https://github.com/user/other-repo',
                    benchmarkDataDirPath: 'data-dir',
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'cargo',
                    benches: [bench('bench_fib_10', 135)],
                },
                gitServerUrl: serverUrl,
                gitHistory: otherRepoGitHistory(),
                expectedDataBaseDirectory: 'benchmark-data-repository',
            },
            {
                it: 'creates new data file in other repository',
                config: {
                    ...defaultCfg,
                    ghRepository: 'https://github.com/user/other-repo',
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'cargo',
                    benches: [bench('bench_fib_10', 135)],
                },
                gitServerUrl: serverUrl,
                gitHistory: otherRepoGitHistory(),
                expectedDataBaseDirectory: 'benchmark-data-repository',
            },
            {
                it: 'creates new suite in data',
                config: defaultCfg,
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'cargo',
                    benches: [bench('other_bench_foo', 100)],
                },
                gitServerUrl: serverUrl,
                gitHistory: gitHistory(),
            },
            {
                it: 'does not create index.html if it already exists',
                config: { ...defaultCfg, benchmarkDataDirPath: 'with-index-html' },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'cargo',
                    benches: [bench('bench_fib_10', 100)],
                },
                gitServerUrl: serverUrl,
                gitHistory: gitHistory({ dir: 'with-index-html', addIndexHtml: false }),
            },
            {
                it: 'does not push to remote when auto-push is off',
                config: { ...defaultCfg, autoPush: false },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'cargo',
                    benches: [bench('bench_fib_10', 135)],
                },
                gitServerUrl: serverUrl,
                gitHistory: gitHistory({ autoPush: false }),
            },
            {
                it: 'does not push to remote when auto-push is off without token',
                config: { ...defaultCfg, autoPush: false, githubToken: undefined },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'cargo',
                    benches: [bench('bench_fib_10', 135)],
                },
                gitServerUrl: serverUrl,
                gitHistory: gitHistory({ autoPush: false, token: undefined }),
            },
            {
                it: 'does not fetch remote when github-token is not set for private repo',
                config: { ...defaultCfg, autoPush: false, githubToken: undefined },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'cargo',
                    benches: [bench('bench_fib_10', 135)],
                },
                gitServerUrl: serverUrl,
                gitHistory: gitHistory({ autoPush: false, token: undefined, fetch: false }),
                privateRepo: true,
            },
            {
                it: 'does not fetch remote when skip-fetch-gh-pages is enabled',
                config: { ...defaultCfg, skipFetchGhPages: true },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'cargo',
                    benches: [bench('bench_fib_10', 135)],
                },
                gitServerUrl: serverUrl,
                gitHistory: gitHistory({ fetch: false, skipFetch: true }),
            },
            {
                it: 'fails when exceeding the threshold',
                config: defaultCfg,
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'cargo',
                    benches: [bench('bench_fib_10', 210)], // Exceeds 2.0 threshold
                },
                gitServerUrl: serverUrl,
                gitHistory: gitHistory(),
                error: [
                    "# Performance Report for **'Test benchmark'**",
                    '',
                    'Benchmark result(s) exceed the regression ratio of 2.',
                    '',
                    'Previous commit: prev commit id',
                    'Current commit: current commit id',
                    '',
                    '### :snail: The following benchmarks show regressions:',
                    '',
                    '| Benchmark suite | Current | Previous | Ratio |',
                    '|-|-|-|-|',
                    '| `bench_fib_10` | `210` ns/iter (`± 20`) | `100` ns/iter (`± 20`) | `2.10` |',
                    '',
                    `This comment was automatically generated by [workflow](${serverUrl}/user/repo/actions?query=workflow%3AWorkflow%20name) using [github-action-benchmark](https://github.com/marketplace/actions/continuous-benchmark).`,
                ],
            },
            {
                it: 'fails when exceeding the threshold - different units',
                config: defaultCfg,
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'cargo',
                    benches: [bench('bench_fib_10', 0.21, '± 0.02', 'us/iter')], // Exceeds 2.0 threshold
                },
                gitServerUrl: serverUrl,
                gitHistory: gitHistory(),
                error: [
                    "# Performance Report for **'Test benchmark'**",
                    '',
                    'Benchmark result(s) exceed the regression ratio of 2.',
                    '',
                    'Previous commit: prev commit id',
                    'Current commit: current commit id',
                    '',
                    '### :snail: The following benchmarks show regressions:',
                    '',
                    '| Benchmark suite | Current | Previous | Ratio |',
                    '|-|-|-|-|',
                    '| `bench_fib_10` | `210` ns/iter (`± 20`) | `100` ns/iter (`± 20`) | `2.10` |',
                    '',
                    `This comment was automatically generated by [workflow](${serverUrl}/user/repo/actions?query=workflow%3AWorkflow%20name) using [github-action-benchmark](https://github.com/marketplace/actions/continuous-benchmark).`,
                ],
            },
            {
                it: 'sends commit message but does not raise an error when exceeding alert threshold but not exceeding failure threshold',
                config: {
                    ...defaultCfg,
                    commentOnAlert: true,
                    githubToken: 'dummy token',
                    alertThreshold: 2,
                    failThreshold: 3,
                },
                added: {
                    commit: commit('current commit id'),
                    date: lastUpdate,
                    tool: 'cargo',
                    benches: [bench('bench_fib_10', 210)], // Exceeds 2.0 threshold but not exceed 3.0 threshold
                },
                gitServerUrl: serverUrl,
                gitHistory: gitHistory(),
                error: undefined,
            },
        ];
        for (const t of normalCases) {
            // FIXME: can't use `it.each` currently as tests running in parallel interfere with each other
            it(t.it, async function () {
                if (t.privateRepo) {
                    gitHubContext.payload.repository = gitHubContext.payload.repository
                        ? { ...gitHubContext.payload.repository, private: true }
                        : null;
                }

                const dataDirPath = path.join(t.expectedDataBaseDirectory ?? '', t.config.benchmarkDataDirPath);
                const originalDataJs = path.join(dataDirPath, 'original_data.js');
                const dataJs = path.join(dataDirPath, 'data.js');
                const indexHtml = path.join(dataDirPath, 'index.html');

                if (await isFile(originalDataJs)) {
                    await fs.copyFile(originalDataJs, dataJs);
                }

                let indexHtmlBefore = null;
                try {
                    indexHtmlBefore = await fs.readFile(indexHtml);
                } catch (_) {
                    // Ignore
                }

                let caughtError: Error | null = null;
                const beforeData = await loadDataJs(dataDirPath, t.gitServerUrl);
                const beforeDate = Date.now();
                try {
                    await writeBenchmark(t.added, t.config);
                } catch (err: any) {
                    if (t.error === undefined) {
                        throw err;
                    }
                    caughtError = err;
                }

                if (t.error) {
                    ok(caughtError);
                    const expected = t.error.join('\n');
                    expect(caughtError.message).toEqual(expected);
                    return;
                }

                // Post condition checks for success cases

                const afterDate = Date.now();

                expect(gitSpy.history).toEqual(t.gitHistory);

                ok(await isDir(dataDirPath));
                ok(await isFile(path.join(dataDirPath, 'index.html')));
                ok(await isFile(dataJs));

                const data = await loadDataJs(dataDirPath, t.gitServerUrl);
                ok(data);

                expect('number').toEqual(typeof data.lastUpdate);
                ok(
                    beforeDate <= data.lastUpdate && data.lastUpdate <= afterDate,
                    `Should be ${beforeDate} <= ${data.lastUpdate} <= ${afterDate}`,
                );
                ok(data.entries[t.config.name]);
                const len = data.entries[t.config.name].length;
                ok(len > 0);
                expect(t.added).toEqual(data.entries[t.config.name][len - 1]); // Check last item is the newest

                if (beforeData !== null) {
                    expect(data.repoUrl).toEqual(beforeData.repoUrl);
                    for (const name of Object.keys(beforeData.entries)) {
                        if (name === t.config.name) {
                            expect(data.entries[name].slice(0, -1)).toEqual(beforeData.entries[name]); // New data was appended
                        } else {
                            expect(data.entries[name]).toEqual(beforeData.entries[name]);
                        }
                    }
                }

                if (indexHtmlBefore !== null) {
                    const indexHtmlAfter = await fs.readFile(indexHtml);
                    expect(indexHtmlAfter).toEqual(indexHtmlBefore); // If index.html is already existing, do not touch it
                }
            });
        }

        const maxRetries = 10;
        const retryCases: Array<{
            it: string;
            error?: RegExp;
            pushErrorMessage: string;
            pushErrorCount: number;
        }> = [
            ...[1, 2].map((retries) => ({
                it: `updates data successfully after ${retries} retries`,
                pushErrorMessage: '... [remote rejected] ...',
                pushErrorCount: retries,
            })),
            {
                it: `gives up updating data after ${maxRetries} retries with an error`,
                pushErrorMessage: '... [remote rejected] ...',
                pushErrorCount: maxRetries,
                error: /Auto-push failed 3 times since the remote branch gh-pages rejected pushing all the time/,
            },
            {
                it: `gives up updating data after ${maxRetries} retries with an error containing "[rejected]" in message`,
                pushErrorMessage: '... [rejected] ...',
                pushErrorCount: maxRetries,
                error: /Auto-push failed 3 times since the remote branch gh-pages rejected pushing all the time/,
            },
            {
                it: 'handles an unexpected error without retry',
                pushErrorMessage: 'Some fatal error',
                pushErrorCount: 1,
                error: /Some fatal error/,
            },
        ];

        it.each(retryCases)('$it', async function (t) {
            gitSpy.pushFailure = t.pushErrorMessage;
            gitSpy.pushFailureCount = t.pushErrorCount;
            const config = { ...defaultCfg, benchmarkDataDirPath: 'with-index-html' };
            const added: Benchmark = {
                commit: commit('current commit id'),
                date: lastUpdate,
                tool: 'cargo',
                benches: [bench('bench_fib_10', 110)],
            };

            const originalDataJs = path.join(config.benchmarkDataDirPath, 'original_data.js');
            const dataJs = path.join(config.benchmarkDataDirPath, 'data.js');
            await fs.copyFile(originalDataJs, dataJs);

            const history = gitHistory({ dir: 'with-index-html', addIndexHtml: false });
            if (t.pushErrorCount > 0) {
                // First 2 commands are fetch and switch. They are not repeated on retry
                const retryHistory = history.slice(2, -1);
                retryHistory.push(['cmd', [[], 'reset', '--hard', 'HEAD~1']]);

                const retries = Math.min(t.pushErrorCount, maxRetries);
                for (let i = 0; i < retries; i++) {
                    history.splice(2, 0, ...retryHistory);
                }
            }

            try {
                await writeBenchmark(added, config);
                expect(gitSpy.history).toEqual(history);
            } catch (err: any) {
                if (t.error === undefined) {
                    throw err;
                }
                ok(t.error.test(err.message), `'${err.message}' did not match to ${t.error}`);
            }
        });

        it('re-clones other repository after rollback when push is rejected', async function () {
            gitSpy.pushFailure = '... [remote rejected] ...';
            gitSpy.pushFailureCount = 1;
            const config = { ...defaultCfg, ghRepository: 'https://github.com/user/other-repo' };
            const added: Benchmark = {
                commit: commit('current commit id'),
                date: lastUpdate,
                tool: 'cargo',
                benches: [bench('bench_fib_10', 135)],
            };

            const dataDirPath = path.join('benchmark-data-repository', config.benchmarkDataDirPath);
            await fs.copyFile(path.join(dataDirPath, 'original_data.js'), path.join(dataDirPath, 'data.js'));

            await writeBenchmark(added, config);

            expect(gitSpy.history).toEqual([
                ...otherRepoGitHistory(),
                ['cmd', [otherRepoGitArgs, 'reset', '--hard', 'HEAD~1']],
                // index.html created by the first attempt survives because rmRF is mocked, so it is not added again
                // (recreating a missing index.html is covered by the addIndexHtmlIfNeeded() tests below)
                ...otherRepoGitHistory({ addIndexHtml: false }),
            ]);
            expect(rmRFSpy).toEqual(['./benchmark-data-repository']);
        });
    });
});

describe('addIndexHtmlIfNeeded()', function () {
    const gitArgs = ['--work-tree=./repo', '--git-dir=./repo/.git'];
    const dir = 'data-dir';
    const indexHtmlRelativePath = path.join(dir, 'index.html');
    let baseDir: string;

    beforeEach(async function () {
        baseDir = await fs.mkdtemp(path.join(os.tmpdir(), 'add-index-html-'));
        await fs.mkdir(path.join(baseDir, dir));
    });

    afterEach(async function () {
        gitSpy.clear();
        await fs.rm(baseDir, { recursive: true, force: true });
    });

    it('creates and adds index.html when missing, and recreates it after it is removed', async function () {
        const indexHtmlFullPath = path.join(baseDir, indexHtmlRelativePath);
        const addIndexHtml = ['cmd', [gitArgs, 'add', indexHtmlRelativePath]];

        await addIndexHtmlIfNeeded(gitArgs, dir, baseDir);

        expect(await fs.readFile(indexHtmlFullPath, 'utf8')).toBe(DEFAULT_INDEX_HTML);
        expect(gitSpy.history).toEqual([addIndexHtml]);

        // Simulate a fresh re-clone that does not contain index.html
        await fs.unlink(indexHtmlFullPath);
        await addIndexHtmlIfNeeded(gitArgs, dir, baseDir);

        expect(await fs.readFile(indexHtmlFullPath, 'utf8')).toBe(DEFAULT_INDEX_HTML);
        expect(gitSpy.history).toEqual([addIndexHtml, addIndexHtml]);
    });

    it('neither overwrites nor adds an existing index.html', async function () {
        const indexHtmlFullPath = path.join(baseDir, indexHtmlRelativePath);
        await fs.writeFile(indexHtmlFullPath, 'custom index.html', 'utf8');

        await addIndexHtmlIfNeeded(gitArgs, dir, baseDir);

        expect(await fs.readFile(indexHtmlFullPath, 'utf8')).toBe('custom index.html');
        expect(gitSpy.history).toEqual([]);
    });
});
