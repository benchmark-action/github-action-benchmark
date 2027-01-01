import * as github from '@actions/github';
import { benchmarkStartTag } from './benchmarkCommentTags';
import * as core from '@actions/core';

export async function findExistingPRReviewId(
    repoOwner: string,
    repoName: string,
    pullRequestNumber: number,
    benchName: string,
    token: string,
) {
    core.debug('findExistingPRReviewId start');
    const client = github.getOctokit(token);

    const request = client.rest.pulls.listReviews.endpoint({
        owner: repoOwner,
        repo: repoName,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        pull_number: pullRequestNumber,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        per_page: 100,
    });
    type ReviewPage = Pick<Awaited<ReturnType<typeof client.rest.pulls.listReviews>>, 'data' | 'headers'>;

    const apiOrigin = new URL(request.url).origin;
    const visitedUrls = new Set<string>();
    let url: string | undefined = request.url;
    let existingReviewId: number | undefined;
    // A failed lookup must not become an empty page, as Octokit's paginator does for HTTP 409.
    while (url !== undefined) {
        let pageUrl: URL;
        try {
            pageUrl = new URL(url);
        } catch {
            throw new Error('Invalid review pagination URL');
        }
        if (pageUrl.origin !== apiOrigin || pageUrl.username || pageUrl.password) {
            throw new Error('Review pagination URL is outside the configured API origin');
        }
        pageUrl.hash = '';
        if (visitedUrls.has(pageUrl.href)) {
            throw new Error('Repeated review pagination URL');
        }
        visitedUrls.add(pageUrl.href);

        const page: ReviewPage = await client.request<ReviewPage['data']>({ ...request, url: pageUrl.href });
        const existingReview = page.data.find((review) => review.body.startsWith(benchmarkStartTag(benchName)));
        if (existingReview) {
            existingReviewId = existingReview.id;
            break;
        }
        const link = page.headers.link;
        url = link?.match(/<([^<>]*)>;\s*rel="next"/)?.[1];
        if (url === undefined && link?.includes('rel="next"')) {
            throw new Error('Invalid review pagination URL');
        }
    }

    core.debug('findExistingPRReviewId start');
    return existingReviewId;
}
