import { getOctokit } from '@actions/github';
import { findExistingPRReviewId } from '../../src/comment/findExistingPRReviewId';
import { leavePRComment } from '../../src/comment/leavePRComment';
import { wrapBodyWithBenchmarkTags } from '../../src/comment/benchmarkCommentTags';

jest.mock('@actions/github', () => ({
    ...jest.requireActual('@actions/github'),
    getOctokit: jest.fn(),
}));

const benchName = 'benchmark';
const token = 'test-token';
const apiBaseUrl = 'https://api.example.invalid';
const reviewPath = '/repos/owner/repo/pulls/123/reviews';
const mockGetOctokit = jest.mocked(getOctokit);

type Review = { id: number; body: string };
type MockOptions = { failedPage?: number; failedStatus?: number; opaqueLinks?: boolean };

function makeReviews(count: number, tagged: number[] = []): Review[] {
    return Array.from({ length: count }, (_, index) => ({
        id: index + 1,
        body: wrapBodyWithBenchmarkTags(tagged.includes(index + 1) ? benchName : 'other benchmark', 'result'),
    }));
}

function mockReviews(reviews: Review[], options: MockOptions = {}) {
    const cursors = new Map<string, number>();
    const requests: { method: string; path: string; page: number }[] = [];
    const fetchReviews = jest.fn(async (input: string, init?: RequestInit) => {
        const url = new URL(input);
        const method = init?.method ?? 'GET';
        const cursor = url.searchParams.get('cursor');
        const page = cursor ? cursors.get(cursor) ?? 0 : Number(url.searchParams.get('page') ?? 1);
        requests.push({ method, path: url.pathname, page });
        expect(url.origin).toBe(apiBaseUrl);
        if (method === 'GET') {
            expect(url.pathname).toBe(reviewPath);
            expect(page).toBeGreaterThan(0);
            if (options.opaqueLinks) expect(url.searchParams.has('page')).toBe(false);
            if (page === options.failedPage) {
                return Response.json(
                    { message: 'Synthetic review lookup failure' },
                    { status: options.failedStatus ?? 500 },
                );
            }
            const pageSize = Number(url.searchParams.get('per_page') ?? 30);
            const headers = new Headers();
            headers.set('Content-Type', 'application/json');
            if (page * pageSize < reviews.length) {
                if (options.opaqueLinks) {
                    const nextCursor = `continuation-${page}`;
                    cursors.set(nextCursor, page + 1);
                    url.searchParams.set('cursor', nextCursor);
                } else {
                    url.searchParams.set('page', String(page + 1));
                }
                headers.set('Link', `<${url}>; rel="next"`);
            }
            return new Response(JSON.stringify(reviews.slice((page - 1) * pageSize, page * pageSize)), { headers });
        }
        if (method === 'POST' || method === 'PUT') {
            expect(url.pathname.startsWith(reviewPath)).toBe(true);
            return Response.json({ id: 999 }, { status: method === 'POST' ? 201 : 200 });
        }
        throw new Error(`Unexpected mocked request: ${method} ${url}`);
    });
    const realGithub = jest.requireActual<typeof import('@actions/github')>('@actions/github');
    mockGetOctokit.mockReturnValue(
        realGithub.getOctokit(token, { baseUrl: apiBaseUrl, request: { fetch: fetchReviews } }),
    );
    return requests;
}

function findReview() {
    return findExistingPRReviewId('owner', 'repo', 123, benchName, token);
}

describe('findExistingPRReviewId()', () => {
    beforeEach(() => {
        mockGetOctokit.mockReset();
    });

    it('returns the first matching review without fetching later pages', async () => {
        const requests = mockReviews(makeReviews(205, [2, 3, 102]));
        expect(await findReview()).toBe(2);
        expect(requests.map((request) => request.page)).toEqual([1]);
    });

    it('finds the matching review beyond the first page', async () => {
        const requests = mockReviews(makeReviews(205, [101, 102, 201]));
        expect(await findReview()).toBe(101);
        expect(requests.map((request) => request.page)).toEqual([1, 2]);
    });

    it('follows the next links to a later page', async () => {
        const requests = mockReviews(makeReviews(205, [205]));
        expect(await findReview()).toBe(205);
        expect(requests.map((request) => request.page)).toEqual([1, 2, 3]);
    });

    it('follows opaque continuation links from the configured API host', async () => {
        const requests = mockReviews(makeReviews(205, [205]), { opaqueLinks: true });
        expect(await findReview()).toBe(205);
        expect(requests.map((request) => request.page)).toEqual([1, 2, 3]);
    });

    it('returns undefined after searching all pages without a matching review', async () => {
        const requests = mockReviews(makeReviews(205));
        expect(await findReview()).toBeUndefined();
        expect(requests.map((request) => request.page)).toEqual([1, 2, 3]);
    });

    it('returns undefined for an empty review list', async () => {
        const requests = mockReviews([]);
        expect(await findReview()).toBeUndefined();
        expect(requests.map((request) => request.page)).toEqual([1]);
    });

    it('does not create an alert if review lookup fails on a later page', async () => {
        const requests = mockReviews(makeReviews(105), { failedPage: 2 });
        await expect(leavePRComment('owner', 'repo', 123, 'new result', benchName, token)).rejects.toThrow(
            'Synthetic review lookup failure',
        );
        expect(requests).toEqual([
            { method: 'GET', path: reviewPath, page: 1 },
            { method: 'GET', path: reviewPath, page: 2 },
        ]);
    });

    it.each([1, 2])('does not create an alert if lookup page %i returns HTTP 409', async (failedPage) => {
        const requests = mockReviews(makeReviews(105), { failedPage, failedStatus: 409 });
        await expect(leavePRComment('owner', 'repo', 123, 'new result', benchName, token)).rejects.toMatchObject({
            status: 409,
        });
        expect(requests.map(({ method, page }) => ({ method, page }))).toEqual(
            Array.from({ length: failedPage }, (_, index) => ({ method: 'GET', page: index + 1 })),
        );
    });

    it('creates a new alert only after exhausting all pages without a match', async () => {
        const requests = mockReviews(makeReviews(105));
        await leavePRComment('owner', 'repo', 123, 'new result', benchName, token);
        expect(requests).toEqual([
            { method: 'GET', path: reviewPath, page: 1 },
            { method: 'GET', path: reviewPath, page: 2 },
            { method: 'POST', path: reviewPath, page: 1 },
        ]);
    });

    it('updates the existing alert on a later page instead of creating a duplicate', async () => {
        const requests = mockReviews(makeReviews(105, [101]));
        await leavePRComment('owner', 'repo', 123, 'new result', benchName, token);
        expect(requests).toEqual([
            { method: 'GET', path: reviewPath, page: 1 },
            { method: 'GET', path: reviewPath, page: 2 },
            { method: 'PUT', path: `${reviewPath}/101`, page: 1 },
        ]);
    });
});

const enterpriseApi = 'https://enterprise.example.invalid/api/v3';
const firstReviewPage = `${enterpriseApi}${reviewPath}?per_page=100`;
type LinkedPage = { reviews: Review[]; link?: string };

function mockLinkedPages(pages: Record<string, LinkedPage>) {
    const requests: { url: string; method: string; authenticated: boolean }[] = [];
    const fetchLinked = jest.fn(async (input: string, init?: RequestInit) => {
        const method = init?.method ?? 'GET';
        requests.push({
            url: input,
            method,
            authenticated: new Headers(init?.headers).get('authorization') === `token ${token}`,
        });
        if (requests.length > Object.keys(pages).length + 1) {
            throw new Error('Synthetic test stops unexpected repeated requests');
        }
        if (method === 'GET') {
            const page = pages[input];
            if (!page) throw new Error('Unexpected synthetic page');
            const headers = new Headers();
            if (page.link) headers.set('Link', page.link);
            return Response.json(page.reviews, { headers });
        }
        if (method === 'POST' || method === 'PUT') {
            return Response.json({ id: 999 }, { status: method === 'POST' ? 201 : 200 });
        }
        throw new Error('Unexpected synthetic request');
    });
    const realGithub = jest.requireActual<typeof import('@actions/github')>('@actions/github');
    mockGetOctokit.mockReturnValue(
        realGithub.getOctokit(token, { baseUrl: enterpriseApi, request: { fetch: fetchLinked } }),
    );
    return requests;
}

function getRequest(url: string) {
    return { url, method: 'GET', authenticated: true };
}

function leaveAlert() {
    return leavePRComment('owner', 'repo', 123, 'new result', benchName, token);
}

function nextLink(url: string) {
    return `<${url}>; rel="next"`;
}

describe('review pagination links', () => {
    beforeEach(() => mockGetOctokit.mockReset());

    it('preserves same-origin enterprise canonical repository links and opaque encoded queries', async () => {
        const nextPage = `${enterpriseApi}/repositories/99/pulls/123/reviews?per_page=100&cursor=x%2F%3A%2B%3D&raw=x%26y`;
        const requests = mockLinkedPages({
            [firstReviewPage]: { reviews: [], link: nextLink(nextPage) },
            [nextPage]: { reviews: [{ id: 101, body: wrapBodyWithBenchmarkTags(benchName, 'result') }] },
        });
        expect(await findReview()).toBe(101);
        expect(requests).toEqual([getRequest(firstReviewPage), getRequest(nextPage)]);
    });

    it.each([
        'https://other.example.invalid/reviews?page=2',
        'http://enterprise.example.invalid/api/v3/reviews?page=2',
        'https://enterprise.example.invalid:8443/api/v3/reviews?page=2',
        'https://synthetic@enterprise.example.invalid/api/v3/reviews?page=2',
    ])('rejects a next link outside the approved API credential boundary: %s', async (foreignPage) => {
        const requests = mockLinkedPages({
            [firstReviewPage]: { reviews: [], link: nextLink(foreignPage) },
            [foreignPage]: { reviews: [] },
        });
        const result = await leaveAlert().then(
            () => 'unexpected success',
            (error: Error) => error.message,
        );
        expect(requests).toEqual([getRequest(firstReviewPage)]);
        expect(result).toBe('Review pagination URL is outside the configured API origin');
    });

    it.each(['<https://[>; rel="next"', '<>; rel="next"', 'malformed; rel="next"'])(
        'rejects malformed next links without writing an alert: %s',
        async (link) => {
            const requests = mockLinkedPages({ [firstReviewPage]: { reviews: [], link } });
            const result = await leaveAlert().then(
                () => 'unexpected success',
                (error: Error) => error.message,
            );
            expect(requests).toEqual([getRequest(firstReviewPage)]);
            expect(result).toBe('Invalid review pagination URL');
        },
    );

    it('rejects a repeated next link without re-requesting the same page', async () => {
        const requests = mockLinkedPages({
            [firstReviewPage]: { reviews: [], link: nextLink(firstReviewPage) },
        });
        const result = await leaveAlert().then(
            () => 'unexpected success',
            (error: Error) => error.message,
        );
        expect(requests).toEqual([getRequest(firstReviewPage)]);
        expect(result).toBe('Repeated review pagination URL');
    });

    it('rejects a cycle involving different page URLs', async () => {
        const nextPage = `${enterpriseApi}${reviewPath}?per_page=100&page=2`;
        const requests = mockLinkedPages({
            [firstReviewPage]: { reviews: [], link: nextLink(nextPage) },
            [nextPage]: { reviews: [], link: nextLink(firstReviewPage) },
        });
        const result = await leaveAlert().then(
            () => 'unexpected success',
            (error: Error) => error.message,
        );
        expect(requests).toEqual([getRequest(firstReviewPage), getRequest(nextPage)]);
        expect(result).toBe('Repeated review pagination URL');
    });
});
