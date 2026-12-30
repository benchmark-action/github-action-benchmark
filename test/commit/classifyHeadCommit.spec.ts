import { strict as A } from 'assert';
import { classifyHeadCommit } from '../../src/commit/classifyHeadCommit';

const PR_HEAD_SHA = 'abcdef0123456789abcdef0123456789abcdef01';
const BASE_SHA = '1111111111111111111111111111111111111111';
const OTHER_SHA = '2222222222222222222222222222222222222222';

let git: { head: string; parents: string[]; fails: boolean };

jest.mock('@actions/core', () => ({
    debug: () => {
        /* do nothing */
    },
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
            default:
                throw new Error(`unexpected git ${args.join(' ')}`);
        }
    },
}));

describe('classifyHeadCommit()', () => {
    beforeEach(() => {
        git = { head: PR_HEAD_SHA, parents: [BASE_SHA], fails: false };
    });

    it('classifies HEAD as the pull request when it is the pull request head', async () => {
        A.deepEqual(await classifyHeadCommit(PR_HEAD_SHA), { kind: 'pull-request' });
    });

    it('classifies a merge commit with the pull request head as a parent as the pull request', async () => {
        git = { head: OTHER_SHA, parents: [BASE_SHA, PR_HEAD_SHA], fails: false };
        A.deepEqual(await classifyHeadCommit(PR_HEAD_SHA), { kind: 'pull-request' });
    });

    it('classifies a single-parent child of the pull request head as another commit', async () => {
        git = { head: OTHER_SHA, parents: [PR_HEAD_SHA], fails: false };
        A.deepEqual(await classifyHeadCommit(PR_HEAD_SHA), { kind: 'other', sha: OTHER_SHA });
    });

    it('classifies an unrelated commit as another commit', async () => {
        git = { head: BASE_SHA, parents: [OTHER_SHA], fails: false };
        A.deepEqual(await classifyHeadCommit(PR_HEAD_SHA), { kind: 'other', sha: BASE_SHA });
    });

    it('classifies HEAD as unknown when git fails', async () => {
        git.fails = true;
        A.deepEqual(await classifyHeadCommit(PR_HEAD_SHA), { kind: 'unknown' });
    });
});
