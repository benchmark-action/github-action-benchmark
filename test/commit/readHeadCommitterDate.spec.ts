import { strict as A } from 'assert';
import { readHeadCommitterDate } from '../../src/commit/readHeadCommitterDate';

const GIT_DATE = '2024-01-15T11:30:00+01:00';

const mockCmd = jest.fn();
jest.mock('../../src/git', () => ({
    cmd: (options: string[], ...args: string[]) => mockCmd(options, ...args),
}));

describe('readHeadCommitterDate()', () => {
    beforeEach(() => {
        mockCmd.mockReset();
    });

    it('returns the trimmed committer date of HEAD', async () => {
        mockCmd.mockResolvedValue(`${GIT_DATE}\n`);
        A.equal(await readHeadCommitterDate(), GIT_DATE);
        expect(mockCmd).toHaveBeenCalledWith([], 'log', '-1', '--no-show-signature', '--format=%cI', 'HEAD');
    });

    it('rejects when git fails', async () => {
        mockCmd.mockRejectedValue(new Error('not a git repository'));
        await expect(readHeadCommitterDate()).rejects.toThrow('not a git repository');
    });
});
