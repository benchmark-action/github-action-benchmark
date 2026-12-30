import * as github from '@actions/github';
import * as core from '@actions/core';
import { wrapBodyWithBenchmarkTags } from './benchmarkCommentTags';
import { findExistingPRReview } from './findExistingPRReview';

export async function clearExistingPRAlertReview(
    repoOwner: string,
    repoName: string,
    pullRequestNumber: number,
    benchName: string,
    commitId: string,
    token: string,
) {
    const commentId = `${benchName} Alert`;
    const existingReview = await findExistingPRReview(repoOwner, repoName, pullRequestNumber, commentId, token);
    if (!existingReview) {
        core.debug('No existing performance alert review to clear');
        return;
    }
    const run = existingReview.body.match(/\n<!-- benchmark-run: (\S+) (\d+) -->\n/);
    if (run && (run[1] !== encodeURIComponent(github.context.workflow) || Number(run[2]) > github.context.runNumber)) {
        core.debug('Skipping performance alert from another workflow or a newer run');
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
        review_id: existingReview.id,
        body: wrapBodyWithBenchmarkTags(commentId, body),
    });
    core.debug('Cleared existing performance alert review');
}
