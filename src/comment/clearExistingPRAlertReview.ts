import * as github from '@actions/github';
import * as core from '@actions/core';
import { wrapBodyWithBenchmarkTags } from './benchmarkCommentTags';
import { findExistingPRReviewId } from './findExistingPRReviewId';

export async function clearExistingPRAlertReview(
    repoOwner: string,
    repoName: string,
    pullRequestNumber: number,
    benchName: string,
    commitId: string,
    token: string,
) {
    const commentId = `${benchName} Alert`;
    const existingReviewId = await findExistingPRReviewId(repoOwner, repoName, pullRequestNumber, commentId, token);
    if (!existingReviewId) {
        core.debug('No existing performance alert review to clear');
        return;
    }
    const client = github.getOctokit(token);
    const body = [
        '# Performance Alert Cleared',
        '',
        `The performance regression reported earlier no longer reproduces as of commit ${commitId}.`,
    ].join('\n');
    await client.rest.pulls.updateReview({
        owner: repoOwner,
        repo: repoName,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        pull_number: pullRequestNumber,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        review_id: existingReviewId,
        body: wrapBodyWithBenchmarkTags(commentId, body),
    });
    core.debug('Cleared existing performance alert review');
}
