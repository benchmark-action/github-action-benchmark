import * as core from '@actions/core';
import { cmd } from '../git';
import { getErrorMessage } from '../getErrorMessage';

export async function classifyHeadCommit(
    prHeadSha: string,
): Promise<{ kind: 'pull-request' } | { kind: 'other'; sha: string } | { kind: 'unknown' }> {
    try {
        const sha = (await cmd([], 'rev-parse', 'HEAD')).trim();
        if (sha === prHeadSha) {
            return { kind: 'pull-request' };
        }
        const parents = await readParents();
        if (parents.length >= 2 && parents.includes(prHeadSha)) {
            return { kind: 'pull-request' };
        }
        return { kind: 'other', sha };
    } catch (err) {
        core.debug(`Could not inspect the checked-out commit: ${getErrorMessage(err)}`);
        return { kind: 'unknown' };
    }
}

// `git log --format=%P` shows no parents at a shallow clone's boundary; the raw commit object still lists them.
async function readParents(): Promise<string[]> {
    const object = await cmd([], 'cat-file', '-p', 'HEAD');
    const headers = object.slice(0, object.indexOf('\n\n'));
    return headers
        .split('\n')
        .filter((line) => line.startsWith('parent '))
        .map((line) => line.slice('parent '.length));
}
