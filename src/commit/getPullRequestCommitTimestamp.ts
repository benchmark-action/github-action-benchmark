import * as core from '@actions/core';
import { classifyHeadCommit } from './classifyHeadCommit';
import { readHeadCommitterDate } from './readHeadCommitterDate';
import { getErrorMessage } from '../getErrorMessage';

export async function getPullRequestCommitTimestamp(prHeadSha: string): Promise<string | undefined> {
    const head = await classifyHeadCommit(prHeadSha);

    if (head.kind === 'other') {
        core.warning(
            `The checked-out commit (${head.sha.slice(
                0,
                7,
            )}) is neither this pull request's head commit (${prHeadSha.slice(
                0,
                7,
            )}) nor its merge commit, so the benchmark results are recorded under the pull request's head commit without a commit date. See https://github.com/benchmark-action/github-action-benchmark#pull-request-commit-date`,
        );
    }
    if (head.kind !== 'pull-request') {
        return undefined;
    }

    try {
        return await readHeadCommitterDate();
    } catch (err) {
        core.debug(`Could not read the committer date of HEAD: ${getErrorMessage(err)}`);
        return undefined;
    }
}
