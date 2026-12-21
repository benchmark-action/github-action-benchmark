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
