import * as core from '@actions/core';
import { classifyHeadCommit } from './classifyHeadCommit';
import { readHeadCommitterDate } from './readHeadCommitterDate';
import { shortSha } from './shortSha';
import { getErrorMessage } from '../getErrorMessage';

export async function getPullRequestCommitTimestamp(prHeadSha: string): Promise<string | undefined> {
    const head = await classifyHeadCommit(prHeadSha);

    switch (head.kind) {
        case 'pull-request':
            try {
                return await readHeadCommitterDate();
            } catch (err) {
                core.debug(`Could not read the committer date of HEAD: ${getErrorMessage(err)}`);
                return undefined;
            }
        case 'other': {
            const checkedOut = shortSha(head.sha);
            const pullRequestHead = shortSha(prHeadSha);
            core.warning(
                `The checked-out commit (${checkedOut}) is neither this pull request's head commit (${pullRequestHead}) nor its merge commit, so the benchmark results are recorded under the pull request's head commit without a commit date. See https://github.com/benchmark-action/github-action-benchmark#pull-request-commit-date`,
            );
            return undefined;
        }
        case 'unknown':
            return undefined;
        default: {
            const unhandled: never = head;
            throw new Error(`Unhandled head commit: ${JSON.stringify(unhandled)}`);
        }
    }
}
