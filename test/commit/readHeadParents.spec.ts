import { strict as A } from 'assert';
import { readHeadParents } from '../../src/commit/readHeadParents';

const BASE_SHA = '1111111111111111111111111111111111111111';
const PR_HEAD_SHA = 'abcdef0123456789abcdef0123456789abcdef01';

const mockGetExecOutput = jest.fn();
jest.mock('@actions/exec', () => ({
    getExecOutput: (...args: unknown[]) => mockGetExecOutput(...args),
}));

function commitObject(parents: string[], message: string): string {
    return [
        'tree 3333333333333333333333333333333333333333',
        ...parents.map((parent) => `parent ${parent}`),
        'author a <a@example.com> 1705311000 +0000',
        'committer c <c@example.com> 1705314600 +0100',
        '',
        message,
        '',
    ].join('\n');
}

describe('readHeadParents()', () => {
    beforeEach(() => {
        mockGetExecOutput.mockReset();
    });

    it('returns the parents listed in the commit object of HEAD', async () => {
        mockGetExecOutput.mockResolvedValue({
            exitCode: 0,
            stdout: commitObject([BASE_SHA, PR_HEAD_SHA], 'm'),
            stderr: '',
        });
        A.deepEqual(await readHeadParents(), [BASE_SHA, PR_HEAD_SHA]);
    });

    it('ignores parent lines in the commit message', async () => {
        mockGetExecOutput.mockResolvedValue({
            exitCode: 0,
            stdout: commitObject([BASE_SHA], `parent ${PR_HEAD_SHA}`),
            stderr: '',
        });
        A.deepEqual(await readHeadParents(), [BASE_SHA]);
    });

    it('reads the commit object without echoing it to the action output', async () => {
        mockGetExecOutput.mockResolvedValue({
            exitCode: 0,
            stdout: commitObject([BASE_SHA], '::stop-commands::x'),
            stderr: '',
        });
        await readHeadParents();
        expect(mockGetExecOutput).toHaveBeenCalledWith('git', ['cat-file', '-p', 'HEAD'], { silent: true });
    });

    it('rejects when git fails', async () => {
        mockGetExecOutput.mockRejectedValue(new Error('not a git repository'));
        await expect(readHeadParents()).rejects.toThrow('not a git repository');
    });
});
