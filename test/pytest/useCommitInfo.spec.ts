/* eslint-disable @typescript-eslint/naming-convention */
import { strict as A } from 'assert';
import * as path from 'path';
import { configFromJobInput } from '../../src/config';
import { extractResult } from '../../src/extract';

const commitInfoId = '9d55ab0434c9088746ae2d134702d782bf088644';
const explicitId = 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb';
const headCommit = {
    author: { username: 'user' },
    committer: { username: 'user' },
    id: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    message: 'add output.json',
    timestamp: 'dummy',
    url: 'https://github.com/user/repo/commit/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
};
const mockContext = { payload: { head_commit: headCommit } };
let mockInputs: { [name: string]: string } = {};

jest.mock('@actions/core', () => ({
    getInput: (name: string) => mockInputs[name] ?? '',
}));
jest.mock('@actions/github', () => ({
    get context() {
        return mockContext;
    },
}));

describe('tool-options.pytest.use-commit-info', () => {
    async function extractWith(inputs: { [name: string]: string }) {
        mockInputs = {
            name: 'Benchmark',
            tool: 'pytest',
            'output-file-path': path.join(__dirname, '..', 'data', 'extract', 'pytest_output.json'),
            'gh-pages-branch': 'gh-pages',
            'benchmark-data-dir-path': '.',
            'alert-threshold': '200%',
            ...inputs,
        };
        return extractResult(await configFromJobInput());
    }

    it('stores the commit id of the pytest output and keeps the triggering commit (#227)', async () => {
        const result = await extractWith({ 'tool-options': 'pytest:\n  use-commit-info: true\n' });
        A.deepEqual(result.benchmarkCommit, { id: commitInfoId });
        A.deepEqual(result.commit, headCommit);
    });

    it('is off by default', async () => {
        A.equal('benchmarkCommit' in (await extractWith({})), false);
    });

    it('gives way to the benchmark-commit input', async () => {
        const result = await extractWith({
            'benchmark-commit': explicitId,
            'tool-options': 'pytest:\n  use-commit-info: true\n',
        });
        A.deepEqual(result.benchmarkCommit, { id: explicitId });
    });
});
