import { promises as fs } from 'fs';
import * as os from 'os';
import * as path from 'path';
import { strict as A } from 'assert';
import { Config, ToolType } from '../src/config';
import { buildToolOptions } from '../src/toolOptions/buildToolOptions';
import { BenchmarkDotnetTimeUnit } from '../src/toolOptions/toolOptionsSchema';
import { extractResult } from '../src/extract';

const dummyWebhookPayload = {
    head_commit: {
        author: null,
        committer: null,
        id: '123456789abcdef',
        message: 'this is dummy',
        timestamp: 'dummy timestamp',
        url: 'https://github.com/dummy/repo',
    },
} as { [key: string]: any };
const defaultToolOptions = buildToolOptions('cargo', new Map());
let dummyCommitData = {};
let lastCommitRequestData = {};
class DummyGitHub {
    rest = {
        repos: {
            getCommit: (data: any) => {
                lastCommitRequestData = data;
                return {
                    status: 200,
                    data: dummyCommitData,
                };
            },
        },
    };
}
const dummyGitHubContext = {
    payload: dummyWebhookPayload,
    repo: {
        owner: 'dummy',
        repo: 'repo',
    },
    ref: 'abcd1234',
};

jest.mock('@actions/github', () => ({
    get context() {
        return dummyGitHubContext;
    },
    getOctokit() {
        return new DummyGitHub();
    },
}));

describe('extractResult()', function () {
    afterAll(function () {
        jest.unmock('@actions/github');
    });

    afterEach(function () {
        dummyGitHubContext.payload = dummyWebhookPayload;
    });

    const normalCases: Array<{
        tool: ToolType;
        file: string;
    }> = [
        {
            tool: 'cargo',
            file: 'cargo_output.txt',
        },
        {
            tool: 'cargo',
            file: 'cargo_output2.txt',
        },
        {
            tool: 'cargo',
            file: 'cargo_output3.txt',
        },
        {
            tool: 'cargo',
            file: 'cargo_output_units.txt',
        },
        {
            tool: 'cargo',
            file: 'criterion_output.txt',
        },
        {
            tool: 'catch2',
            file: 'catch2_output_v2.txt',
        },
        {
            tool: 'catch2',
            file: 'catch2_output_v3.txt',
        },
        {
            tool: 'go',
            file: 'go_output.txt',
        },
        {
            tool: 'go',
            file: 'go_fiber_output.txt',
        },
        {
            tool: 'go',
            file: 'go_fiber_duplicate_names_output.txt',
        },
        {
            tool: 'go',
            file: 'go_single_package_output.txt',
        },
        {
            tool: 'benchmarkjs',
            file: 'benchmarkjs_output.txt',
        },
        {
            tool: 'benchmarkluau',
            file: 'benchmarkluau_output.txt',
        },
        {
            tool: 'pytest',
            file: 'pytest_output.json',
        },
        {
            tool: 'googlecpp',
            file: 'googlecpp_output.json',
        },
        {
            tool: 'pytest',
            file: 'pytest_several_units.json',
        },
        {
            tool: 'catch2',
            file: 'issue16_output.txt',
        },
        {
            tool: 'julia',
            file: 'julia_output.json',
        },
        {
            tool: 'jmh',
            file: 'jmh_output.json',
        },
        {
            tool: 'jmh',
            file: 'jmh_output_2.json',
        },
        {
            tool: 'benchmarkdotnet',
            file: 'benchmarkdotnet.json',
        },
        {
            tool: 'customBiggerIsBetter',
            file: 'customBiggerIsBetter_output.json',
        },
        {
            tool: 'customSmallerIsBetter',
            file: 'customSmallerIsBetter_output.json',
        },
        {
            tool: 'customSmallerIsBetter',
            file: 'customSmallerIsBetter_output2.json',
        },
    ];

    it.each(normalCases)(`extracts benchmark output from $tool - $file`, async function (test) {
        jest.useFakeTimers({
            now: 1712131503296,
        });
        const outputFilePath = path.join(__dirname, 'data', 'extract', test.file);
        const config = {
            toolOptions: defaultToolOptions,
            tool: test.tool,
            outputFilePath,
        } as Config;
        const bench = await extractResult(config);

        expect(bench).toMatchSnapshot();

        jest.useRealTimers();
    });

    describe('benchmarkdotnet time unit', function () {
        const outputFilePath = path.join(__dirname, 'data', 'extract', 'benchmarkdotnet.json');
        function configWithTimeUnit(timeUnit: BenchmarkDotnetTimeUnit): Config {
            return {
                tool: 'benchmarkdotnet',
                outputFilePath,
                toolOptions: { ...defaultToolOptions, benchmarkdotnet: { timeUnit } },
            } as Config;
        }

        it('reports nanoseconds with the default tool options', async function () {
            const config = { tool: 'benchmarkdotnet', outputFilePath, toolOptions: defaultToolOptions } as Config;
            const bench = await extractResult(config);

            expect(bench.benches).toEqual([
                { name: 'Sample.Benchmarks.Fib10', value: 24.4202085009643, unit: 'ns', range: '± 0.1981212530783709' },
                {
                    name: 'Sample.Benchmarks.Fib20',
                    value: 51.52008151549559,
                    unit: 'ns',
                    range: '± 0.7903737021529575',
                },
            ]);
        });

        it.each([
            { timeUnit: 'ns', nanosecondsPerUnit: 1 },
            { timeUnit: 'us', nanosecondsPerUnit: 1e3 },
            { timeUnit: 'ms', nanosecondsPerUnit: 1e6 },
            { timeUnit: 's', nanosecondsPerUnit: 1e9 },
        ] as const)(
            'converts mean and standard deviation to $timeUnit',
            async function ({ timeUnit, nanosecondsPerUnit }) {
                const bench = await extractResult(configWithTimeUnit(timeUnit));

                expect(bench.benches.map((b) => b.name)).toEqual([
                    'Sample.Benchmarks.Fib10',
                    'Sample.Benchmarks.Fib20',
                ]);
                expect(bench.benches.map((b) => b.unit)).toEqual([timeUnit, timeUnit]);
                expect(bench.benches[0].value * nanosecondsPerUnit).toBeCloseTo(24.4202085009643, 9);
                expect(bench.benches[1].value * nanosecondsPerUnit).toBeCloseTo(51.52008151549559, 9);

                const stdDevs = bench.benches.map((b) => Number(b.range?.replace('± ', '')));
                expect(stdDevs[0] * nanosecondsPerUnit).toBeCloseTo(0.1981212530783709, 9);
                expect(stdDevs[1] * nanosecondsPerUnit).toBeCloseTo(0.7903737021529575, 9);
            },
        );

        it('reports a microsecond value 1000 times smaller than the nanosecond value', async function () {
            const bench = await extractResult(configWithTimeUnit('us'));

            expect(bench.benches[0]).toEqual({
                name: 'Sample.Benchmarks.Fib10',
                value: 0.0244202085009643,
                unit: 'us',
                range: '± 0.0001981212530783709',
            });
        });
    });

    describe('pytest commit info', function () {
        const now = 1712131503296;
        const outputFilePath = path.join(__dirname, 'data', 'extract', 'pytest_output.json');
        // Values recorded in test/data/extract/pytest_output.json
        const benchmarkedCommitId = '9d55ab0434c9088746ae2d134702d782bf088644';
        const benchmarkedCommitTime = '2019-11-16T12:10:30+09:00';
        const benchmarkRunDate = Date.UTC(2019, 10, 17, 2, 22, 16, 817); // "datetime": "2019-11-17T02:22:16.817862"
        const eventCommit = {
            author: { name: 'author', username: 'author-user' },
            committer: { name: 'committer', username: 'committer-user' },
            id: '123456789abcdef',
            message: 'add output.json',
            timestamp: '2024-02-02T14:58:14Z',
            url: 'https://github.com/dummy/repo/commit/123456789abcdef',
        };
        let tmpDir: string;

        function pytestConfig(useCommitInfo: boolean, file: string = outputFilePath): Config {
            return {
                tool: 'pytest',
                outputFilePath: file,
                toolOptions: { ...defaultToolOptions, pytest: { useCommitInfo } },
            } as Config;
        }

        async function writeModifiedOutput(modify: (json: Record<string, unknown>) => void): Promise<string> {
            const json = JSON.parse(await fs.readFile(outputFilePath, 'utf8'));
            modify(json);
            const file = path.join(tmpDir, 'pytest_output.json');
            await fs.writeFile(file, JSON.stringify(json), 'utf8');
            return file;
        }

        beforeEach(async function () {
            jest.useFakeTimers({ now });
            dummyGitHubContext.payload = { head_commit: eventCommit };
            tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'extract-pytest-'));
        });

        afterEach(async function () {
            jest.useRealTimers();
            await fs.rm(tmpDir, { recursive: true, force: true });
        });

        it.each([
            { what: 'the default tool options', toolOptions: defaultToolOptions },
            { what: 'useCommitInfo false', toolOptions: { ...defaultToolOptions, pytest: { useCommitInfo: false } } },
        ])(
            'uses the commit which triggered the workflow and the current time with $what',
            async function ({ toolOptions }) {
                const config = { tool: 'pytest', outputFilePath, toolOptions } as Config;
                const bench = await extractResult(config);

                expect(bench.commit).toEqual(eventCommit);
                expect(bench.date).toEqual(now);
            },
        );

        it('uses the commit id, the commit time and the run time from the output when useCommitInfo is true', async function () {
            const config = pytestConfig(true);
            const bench = await extractResult(config);

            expect(bench.commit).toEqual({
                author: eventCommit.author,
                committer: eventCommit.committer,
                id: benchmarkedCommitId,
                message: `Benchmark of commit ${benchmarkedCommitId} (project: github-action-benchmark, branch: pytest, with uncommitted changes)`,
                timestamp: benchmarkedCommitTime,
                url: `https://github.com/dummy/repo/commit/${benchmarkedCommitId}`,
            });
            expect(bench.date).toEqual(benchmarkRunDate);
            expect(bench.benches).toHaveLength(2);
        });

        it('keeps the URL of the triggering commit when it does not contain the commit id', async function () {
            const url = 'https://github.com/dummy/repo/pull/1';
            dummyGitHubContext.payload = { head_commit: { ...eventCommit, url } };
            const config = pytestConfig(true);
            const bench = await extractResult(config);

            expect(bench.commit.id).toEqual(benchmarkedCommitId);
            expect(bench.commit.url).toEqual(url);
        });

        it('keeps the triggering commit with the commit time from the output when it was recorded on the same commit', async function () {
            dummyGitHubContext.payload = { head_commit: { ...eventCommit, id: benchmarkedCommitId } };
            const config = pytestConfig(true);
            const bench = await extractResult(config);

            expect(bench.commit).toEqual({ ...eventCommit, id: benchmarkedCommitId, timestamp: benchmarkedCommitTime });
            expect(bench.date).toEqual(benchmarkRunDate);
        });

        it('keeps the triggering commit as is when it was recorded on the same commit without a commit time', async function () {
            dummyGitHubContext.payload = { head_commit: { ...eventCommit, id: benchmarkedCommitId } };
            const file = await writeModifiedOutput(
                (json) => (json.commit_info = { id: benchmarkedCommitId, time: null }),
            );
            const config = pytestConfig(true, file);
            const bench = await extractResult(config);

            expect(bench.commit).toEqual({ ...eventCommit, id: benchmarkedCommitId });
        });

        it('keeps the commit time of the triggering commit when commit_info.time is not a string', async function () {
            const file = await writeModifiedOutput(
                (json) => (json.commit_info = { id: benchmarkedCommitId, time: 1573873830 }),
            );
            const config = pytestConfig(true, file);
            const bench = await extractResult(config);

            expect(bench.commit.id).toEqual(benchmarkedCommitId);
            expect(bench.commit.timestamp).toEqual(eventCommit.timestamp);
        });

        it.each([
            { what: 'commit_info is missing', modify: (json: Record<string, unknown>) => delete json.commit_info },
            {
                what: 'the benchmark was not run in a git repository',
                modify: (json: Record<string, unknown>) =>
                    (json.commit_info = {
                        id: 'unversioned',
                        time: null,
                        author_time: null,
                        dirty: false,
                        project: 'project',
                        branch: '(unknown)',
                    }),
            },
            {
                what: 'git failed when the benchmark was run',
                modify: (json: Record<string, unknown>) =>
                    (json.commit_info = { id: 'unknown', time: null, author_time: null, dirty: false, error: 'error' }),
            },
            {
                what: 'the id is not a hexadecimal commit id',
                modify: (json: Record<string, unknown>) => (json.commit_info = { id: '9d55ab0434c9+', dirty: true }),
            },
            {
                what: 'the id is a number',
                modify: (json: Record<string, unknown>) => (json.commit_info = { id: 1234567, dirty: false }),
            },
            {
                what: 'commit_info has no id',
                modify: (json: Record<string, unknown>) => (json.commit_info = { id: null, dirty: false }),
            },
        ])('falls back to the triggering commit when $what', async function ({ modify }) {
            const file = await writeModifiedOutput(modify);
            const config = pytestConfig(true, file);
            const bench = await extractResult(config);

            expect(bench.commit).toEqual(eventCommit);
            expect(bench.date).toEqual(benchmarkRunDate);
        });

        it.each([
            { what: 'missing', datetime: undefined },
            { what: 'not a date', datetime: 'yesterday' },
            { what: 'a bare number string', datetime: '1' },
            { what: 'a date without a time', datetime: '2019-11-17' },
            { what: 'a timestamp with trailing text', datetime: '2019-11-17T02:22:16.817862 UTC' },
            { what: 'an impossible calendar date', datetime: '2019-02-30T02:22:16Z' },
            { what: 'an impossible calendar date without a timezone', datetime: '2019-02-29T02:22:16.817862' },
            { what: 'an impossible calendar date with an offset', datetime: '2019-04-31T11:22:16+09:00' },
            { what: 'a number', datetime: 2019 },
            { what: 'an array', datetime: ['2019-11-17T02:22:16.817862'] },
            { what: 'an object', datetime: { date: '2019-11-17' } },
        ])('falls back to the current time when datetime is $what', async function ({ datetime }) {
            const file = await writeModifiedOutput((json) => {
                if (datetime === undefined) {
                    delete json.datetime;
                } else {
                    json.datetime = datetime;
                }
            });
            const config = pytestConfig(true, file);
            const bench = await extractResult(config);

            expect(bench.commit.id).toEqual(benchmarkedCommitId);
            expect(bench.date).toEqual(now);
        });

        it('accepts a leap day', async function () {
            const file = await writeModifiedOutput((json) => (json.datetime = '2020-02-29T02:22:16.817862'));
            const config = pytestConfig(true, file);
            const bench = await extractResult(config);

            expect(bench.date).toEqual(Date.UTC(2020, 1, 29, 2, 22, 16, 817));
        });

        it('respects a timezone designator in datetime', async function () {
            const file = await writeModifiedOutput((json) => (json.datetime = '2019-11-17T11:22:16.817+09:00'));
            const config = pytestConfig(true, file);
            const bench = await extractResult(config);

            expect(bench.date).toEqual(benchmarkRunDate);
        });

        it('leaves out details which are not in the output from the generated commit message', async function () {
            const file = await writeModifiedOutput((json) => (json.commit_info = { id: benchmarkedCommitId }));
            const config = pytestConfig(true, file);
            const bench = await extractResult(config);

            expect(bench.commit.message).toEqual(`Benchmark of commit ${benchmarkedCommitId}`);
            expect(bench.commit.timestamp).toEqual(eventCommit.timestamp);
        });

        it('is ignored for other tools', async function () {
            const config = {
                tool: 'go',
                outputFilePath: path.join(__dirname, 'data', 'extract', 'go_output.txt'),
                toolOptions: { ...defaultToolOptions, pytest: { useCommitInfo: true } },
            } as Config;
            const bench = await extractResult(config);

            expect(bench.commit).toEqual(eventCommit);
            expect(bench.date).toEqual(now);
        });
    });

    it('raises an error on unexpected tool', async function () {
        const config = {
            toolOptions: defaultToolOptions,
            tool: 'foo' as any,
            outputFilePath: path.join(__dirname, 'data', 'extract', 'go_output.txt'),
        } as Config;
        await A.rejects(extractResult(config), /^Error: FATAL: Unexpected tool: 'foo'$/);
    });

    it('raises an error when output file is not readable', async function () {
        const config = {
            toolOptions: defaultToolOptions,
            tool: 'go',
            outputFilePath: 'path/does/not/exist.txt',
        } as Config;
        await A.rejects(extractResult(config));
    });

    it('raises an error when no output found', async function () {
        const config = {
            toolOptions: defaultToolOptions,
            tool: 'cargo',
            outputFilePath: path.join(__dirname, 'data', 'extract', 'go_output.txt'),
        } as Config;
        await A.rejects(extractResult(config), /^Error: No benchmark result was found in /);
    });

    it.each(['pytest', 'googlecpp', 'jmh', 'customBiggerIsBetter', 'customSmallerIsBetter'] as const)(
        `raises an error when output file is not in JSON with tool '%s'`,
        async function (tool) {
            const file = 'go_output.txt';
            // Note: go_output.txt is not in JSON format!
            const outputFilePath = path.join(__dirname, 'data', 'extract', file);
            const config = { tool, outputFilePath, toolOptions: defaultToolOptions } as Config;
            await A.rejects(extractResult(config), /must be JSON file/);
        },
    );

    it('collects the commit information from pull_request payload as fallback', async function () {
        dummyGitHubContext.payload = {
            pull_request: {
                title: 'this is title',
                html_url: 'https://github.com/dummy/repo/pull/1',
                head: {
                    sha: 'abcdef0123456789',
                    user: {
                        login: 'user',
                    },
                    repo: {
                        updated_at: 'repo updated at timestamp',
                    },
                },
            },
        };
        const outputFilePath = path.join(__dirname, 'data', 'extract', 'go_output.txt');
        const config = {
            toolOptions: defaultToolOptions,
            tool: 'go',
            outputFilePath,
        } as Config;
        const { commit } = await extractResult(config);
        const expectedUser = {
            name: 'user',
            username: 'user',
        };
        A.deepEqual(commit.author, expectedUser);
        A.deepEqual(commit.committer, expectedUser);
        A.equal(commit.id, 'abcdef0123456789');
        A.equal(commit.message, 'this is title');
        A.equal(commit.timestamp, 'repo updated at timestamp');
        A.equal(commit.url, 'https://github.com/dummy/repo/pull/1/commits/abcdef0123456789');
    });

    it('collects the commit information from specified ref via REST API as fallback when githubToken and ref provided', async function () {
        dummyGitHubContext.payload = {};
        dummyCommitData = {
            author: {
                login: 'testAuthorLogin',
            },
            committer: {
                login: 'testCommitterLogin',
            },
            commit: {
                author: {
                    name: 'test author',
                    date: 'author updated at timestamp',
                    email: 'author@testdummy.com',
                },
                committer: {
                    name: 'test committer',
                    // We use the `author.date` instead.
                    // date: 'committer updated at timestamp',
                    email: 'committer@testdummy.com',
                },
                message: 'test message',
            },
            sha: 'abcd1234',
            html_url: 'https://github.com/dymmy/repo/commit/abcd1234',
        };
        const outputFilePath = path.join(__dirname, 'data', 'extract', 'go_output.txt');
        const config = {
            toolOptions: defaultToolOptions,
            tool: 'go',
            outputFilePath,
            githubToken: 'abcd1234',
            ref: 'refs/pull/123/head',
        } as Config;

        const { commit } = await extractResult(config);

        const expectedCommit = {
            id: 'abcd1234',
            message: 'test message',
            timestamp: 'author updated at timestamp',
            url: 'https://github.com/dymmy/repo/commit/abcd1234',
            author: {
                name: 'test author',
                username: 'testAuthorLogin',
                email: 'author@testdummy.com',
            },
            committer: {
                name: 'test committer',
                username: 'testCommitterLogin',
                email: 'committer@testdummy.com',
            },
        };
        A.deepEqual(lastCommitRequestData, {
            owner: 'dummy',
            repo: 'repo',
            ref: 'refs/pull/123/head',
        });
        A.deepEqual(commit, expectedCommit);
    });

    it('collects the commit information from current head via REST API as fallback when githubToken is provided', async function () {
        dummyGitHubContext.payload = {};
        dummyCommitData = {
            author: {
                login: 'testAuthorLogin',
            },
            committer: {
                login: 'testCommitterLogin',
            },
            commit: {
                author: {
                    name: 'test author',
                    date: 'author updated at timestamp',
                    email: 'author@testdummy.com',
                },
                committer: {
                    name: 'test committer',
                    // We use the `author.date` instead.
                    // date: 'committer updated at timestamp',
                    email: 'committer@testdummy.com',
                },
                message: 'test message',
            },
            sha: 'abcd1235',
            html_url: 'https://github.com/dymmy/repo/commit/abcd1234',
        };
        const outputFilePath = path.join(__dirname, 'data', 'extract', 'go_output.txt');
        const config = {
            toolOptions: defaultToolOptions,
            tool: 'go',
            outputFilePath,
            githubToken: 'abcd1234',
        } as Config;

        const { commit } = await extractResult(config);

        const expectedCommit = {
            id: 'abcd1235',
            message: 'test message',
            timestamp: 'author updated at timestamp',
            url: 'https://github.com/dymmy/repo/commit/abcd1234',
            author: {
                name: 'test author',
                username: 'testAuthorLogin',
                email: 'author@testdummy.com',
            },
            committer: {
                name: 'test committer',
                username: 'testCommitterLogin',
                email: 'committer@testdummy.com',
            },
        };
        A.deepEqual(lastCommitRequestData, {
            owner: 'dummy',
            repo: 'repo',
            ref: 'abcd1234',
        });
        A.deepEqual(commit, expectedCommit);
    });

    it('raises an error when commit information is not found in webhook payload and no githubToken is provided', async function () {
        dummyGitHubContext.payload = {};
        const outputFilePath = path.join(__dirname, 'data', 'extract', 'go_output.txt');
        const config = {
            toolOptions: defaultToolOptions,
            tool: 'go',
            outputFilePath,
        } as Config;
        await A.rejects(extractResult(config), /^Error: No commit information is found in payload/);
    });
});
