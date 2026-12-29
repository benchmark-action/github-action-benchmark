const RE_COMMIT_ID = /^[0-9a-f]{7,40}$/i;

export function resolveBenchmarkCommit(input: string | undefined): string | undefined {
    if (!input) {
        return undefined;
    }
    if (!RE_COMMIT_ID.test(input)) {
        throw new Error(
            `'benchmark-commit' input must be a commit id of 7 to 40 hexadecimal characters but got '${input}'`,
        );
    }
    return input.toLowerCase();
}
