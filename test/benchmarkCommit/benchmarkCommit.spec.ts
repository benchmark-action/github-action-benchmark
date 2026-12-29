/* eslint-disable @typescript-eslint/naming-convention */
import { strict as A } from 'assert';
import { promises as fs } from 'fs';
import * as os from 'os';
import * as path from 'path';
import { configFromJobInput } from '../../src/config';
import { extractResult } from '../../src/extract';
import { DataJson, writeBenchmark } from '../../src/write';
import { FakedOctokit, fakedRepos } from '../fakedOctokit';

const triggeringId = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
const benchmarkedId = '9d55ab0434c9088746ae2d134702d782bf088644';

const headCommit = {
    author: { username: 'user' },
    committer: { username: 'user' },
    id: triggeringId,
    message: 'add output.json',
    timestamp: 'dummy',
    url: `https://github.com/user/repo/commit/${triggeringId}`,
};
const mockContext = {
    repo: { owner: 'user', repo: 'repo' },
    payload: {
        head_commit: headCommit,
        repository: { private: false, html_url: 'https://github.com/user/repo' },
    },
    workflow: 'Workflow name',
};
const mockInputs: { [name: string]: string } = {};

jest.mock('@actions/core', () => ({
    debug: jest.fn(),
    warning: jest.fn(),
    getInput: (name: string) => mockInputs[name] ?? '',
}));
jest.mock('@actions/github', () => ({
    get context() {
        return mockContext;
    },
    getOctokit: (token: string) => new FakedOctokit(token),
}));

describe('benchmark-commit input on a push event', () => {
    let dir: string;
    let dataPath: string;

    beforeEach(async () => {
        dir = await fs.mkdtemp(path.join(os.tmpdir(), 'benchmark-commit-'));
        dataPath = path.join(dir, 'data.json');
        const previous = { ...headCommit, id: 'cccccccccccccccccccccccccccccccccccccccc' };
        const data = {
            lastUpdate: 0,
            repoUrl: '',
            entries: { Benchmark: [{ commit: previous, date: 0, tool: 'pytest', benches: [] }] },
        };
        await fs.writeFile(dataPath, JSON.stringify(data));
        Object.assign(mockInputs, {
            name: 'Benchmark',
            tool: 'pytest',
            'output-file-path': path.join(__dirname, '..', 'data', 'extract', 'pytest_output.json'),
            'gh-pages-branch': 'gh-pages',
            'benchmark-data-dir-path': '.',
            'github-token': 'dummy',
            'comment-always': 'true',
            'save-data-file': 'true',
            'alert-threshold': '200%',
            'external-data-json-path': dataPath,
        });
    });

    afterEach(async () => {
        fakedRepos.clear();
        await fs.rm(dir, { recursive: true });
    });

    async function run(benchmarkCommit: string) {
        mockInputs['benchmark-commit'] = benchmarkCommit;
        const config = await configFromJobInput();
        await writeBenchmark(await extractResult(config), config);
        const data: DataJson = JSON.parse(await fs.readFile(dataPath, 'utf8'));
        return data.entries.Benchmark[1];
    }

    it('stores the benchmarked commit and comments on the triggering commit (#227)', async () => {
        const stored = await run(benchmarkedId);
        A.deepEqual(stored.benchmarkCommit, { id: benchmarkedId });
        A.deepEqual(stored.commit, headCommit);
        A.equal(fakedRepos.lastCall().commit_sha, triggeringId);
    });

    it('does not store a benchmarked commit when the input is empty', async () => {
        const stored = await run('');
        A.equal('benchmarkCommit' in stored, false);
        A.deepEqual(stored.commit, headCommit);
    });

    it('fails on a value that is not a commit id', async () => {
        await A.rejects(run('main'), /'benchmark-commit' input must be a commit id/);
    });
});
