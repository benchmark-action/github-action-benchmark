import * as github from '@actions/github';
import { benchmarkStartTag } from './benchmarkCommentTags';
import * as core from '@actions/core';

export async function findExistingPRReview(
    repoOwner: string,
    repoName: string,
    pullRequestNumber: number,
    benchName: string,
    token: string,
) {
    core.debug('findExistingPRReview start');
    const client = github.getOctokit(token);

    const perPage = 100;
    for (let page = 1; ; page++) {
        const { data } = await client.rest.pulls.listReviews({
            owner: repoOwner,
            repo: repoName,
            // eslint-disable-next-line @typescript-eslint/naming-convention
            pull_number: pullRequestNumber,
            // eslint-disable-next-line @typescript-eslint/naming-convention
            per_page: perPage,
            page,
        });
        const review = data.find((entry) => entry.body.startsWith(benchmarkStartTag(benchName)));
        if (review || data.length < perPage) {
            return review;
        }
    }
}
