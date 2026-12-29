const RE_FULL_COMMIT_ID = /^[0-9a-f]{40}$/i;

export function getPytestCommitId(id: unknown): string | undefined {
    return typeof id === 'string' && RE_FULL_COMMIT_ID.test(id) ? id.toLowerCase() : undefined;
}
