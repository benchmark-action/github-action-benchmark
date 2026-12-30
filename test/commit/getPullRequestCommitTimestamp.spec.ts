import { strict as A } from 'assert';
import { getPullRequestCommitTimestamp } from '../../src/commit/getPullRequestCommitTimestamp';

const PR_HEAD_SHA = 'abcdef0123456789abcdef0123456789abcdef01';
const OTHER_SHA = '1111111111111111111111111111111111111111';
const GIT_DATE = '2024-01-15T11:30:00+01:00';

const mockWarning = jest.fn();
const mockClassifyHeadCommit = jest.fn();
const mockReadHeadCommitterDate = jest.fn();
jest.mock('@actions/core', () => ({
    debug: () => {
        /* do nothing */
    },
    warning: (message: string) => mockWarning(message),
}));
jest.mock('../../src/commit/classifyHeadCommit', () => ({
    classifyHeadCommit: (prHeadSha: string) => mockClassifyHeadCommit(prHeadSha),
}));
jest.mock('../../src/commit/readHeadCommitterDate', () => ({
    readHeadCommitterDate: () => mockReadHeadCommitterDate(),
}));

describe('getPullRequestCommitTimestamp()', () => {
    beforeEach(() => {
        mockWarning.mockReset();
        mockClassifyHeadCommit.mockReset();
        mockReadHeadCommitterDate.mockReset();
        mockReadHeadCommitterDate.mockResolvedValue(GIT_DATE);
    });

    it('returns the committer date of HEAD when HEAD is the pull request', async () => {
        mockClassifyHeadCommit.mockResolvedValue({ kind: 'pull-request' });
        A.equal(await getPullRequestCommitTimestamp(PR_HEAD_SHA), GIT_DATE);
        expect(mockClassifyHeadCommit).toHaveBeenCalledWith(PR_HEAD_SHA);
        expect(mockWarning).not.toHaveBeenCalled();
    });

    it('returns undefined and warns once when HEAD is another commit', async () => {
        mockClassifyHeadCommit.mockResolvedValue({ kind: 'other', sha: OTHER_SHA });
        A.equal(await getPullRequestCommitTimestamp(PR_HEAD_SHA), undefined);
        expect(mockWarning).toHaveBeenCalledTimes(1);
        expect(mockWarning).toHaveBeenCalledWith(
            "The checked-out commit (1111111) is neither this pull request's head commit (abcdef0) nor its merge commit, so the benchmark results are recorded under the pull request's head commit without a commit date. See https://github.com/benchmark-action/github-action-benchmark#pull-request-commit-date",
        );
        expect(mockReadHeadCommitterDate).not.toHaveBeenCalled();
    });

    it('returns undefined without a warning when HEAD cannot be classified', async () => {
        mockClassifyHeadCommit.mockResolvedValue({ kind: 'unknown' });
        A.equal(await getPullRequestCommitTimestamp(PR_HEAD_SHA), undefined);
        expect(mockWarning).not.toHaveBeenCalled();
        expect(mockReadHeadCommitterDate).not.toHaveBeenCalled();
    });

    it('returns undefined when reading the committer date fails', async () => {
        mockClassifyHeadCommit.mockResolvedValue({ kind: 'pull-request' });
        mockReadHeadCommitterDate.mockRejectedValue(new Error('git failed'));
        A.equal(await getPullRequestCommitTimestamp(PR_HEAD_SHA), undefined);
        expect(mockWarning).not.toHaveBeenCalled();
    });
});
