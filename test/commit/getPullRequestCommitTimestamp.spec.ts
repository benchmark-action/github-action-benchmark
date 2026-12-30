import { strict as A } from 'assert';
import { getPullRequestCommitTimestamp } from '../../src/commit/getPullRequestCommitTimestamp';

const HEAD_SHA = 'abcdef0123456789abcdef0123456789abcdef01';
const BASE_SHA = '1111111111111111111111111111111111111111';
const MERGE_SHA = '2222222222222222222222222222222222222222';
const GIT_DATE = '2024-01-15T11:30:00+01:00';

let git: { head: string; parents: string[]; date: string; fails: boolean };

const mockWarning = jest.fn();
jest.mock('@actions/core', () => ({
    debug: () => {
        /* do nothing */
    },
    warning: (message: string) => mockWarning(message),
}));
jest.mock('../../src/git', () => ({
    async cmd(_options: string[], ...args: string[]) {
        if (git.fails) {
            throw new Error('not a git repository');
        }
        switch (args.join(' ')) {
            case 'rev-parse HEAD':
                return `${git.head}\n`;
            case 'cat-file -p HEAD':
                return [
                    'tree 3333333333333333333333333333333333333333',
                    ...git.parents.map((parent) => `parent ${parent}`),
                    'author a <a@example.com> 1705311000 +0000',
                    'committer c <c@example.com> 1705314600 +0100',
                    '',
                    'message',
                    '',
                ].join('\n');
            case 'log -1 --format=%cI HEAD':
                return `${git.date}\n`;
            default:
                throw new Error(`unexpected git ${args.join(' ')}`);
        }
    },
}));

describe('getPullRequestCommitTimestamp()', () => {
    beforeEach(() => {
        mockWarning.mockReset();
        git = { head: HEAD_SHA, parents: [BASE_SHA], date: GIT_DATE, fails: false };
    });

    it('returns the committer date of HEAD when HEAD is the pull request head', async () => {
        A.equal(await getPullRequestCommitTimestamp(HEAD_SHA), GIT_DATE);
        expect(mockWarning).not.toHaveBeenCalled();
    });

    it('returns the committer date of HEAD when HEAD is a merge commit with the pull request head as a parent', async () => {
        git = { head: MERGE_SHA, parents: [BASE_SHA, HEAD_SHA], date: GIT_DATE, fails: false };
        A.equal(await getPullRequestCommitTimestamp(HEAD_SHA), GIT_DATE);
        expect(mockWarning).not.toHaveBeenCalled();
    });

    it('returns undefined and warns once when HEAD is unrelated to the pull request', async () => {
        git = { head: BASE_SHA, parents: [MERGE_SHA], date: GIT_DATE, fails: false };
        A.equal(await getPullRequestCommitTimestamp(HEAD_SHA), undefined);
        expect(mockWarning).toHaveBeenCalledTimes(1);
        expect(mockWarning).toHaveBeenCalledWith(
            "The checked-out commit (1111111) is neither this pull request's head commit (abcdef0) nor its merge commit, so the benchmark results are recorded under the pull request's head commit without a commit date. See https://github.com/benchmark-action/github-action-benchmark#pull-request-commit-date",
        );
    });

    it('returns undefined and warns when HEAD is a single-parent child of the pull request head', async () => {
        git = { head: MERGE_SHA, parents: [HEAD_SHA], date: GIT_DATE, fails: false };
        A.equal(await getPullRequestCommitTimestamp(HEAD_SHA), undefined);
        expect(mockWarning).toHaveBeenCalledTimes(1);
    });

    it('returns undefined without a warning when git fails', async () => {
        git.fails = true;
        A.equal(await getPullRequestCommitTimestamp(HEAD_SHA), undefined);
        expect(mockWarning).not.toHaveBeenCalled();
    });
});
