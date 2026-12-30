import * as core from '@actions/core';
import { cmd } from '../git';
import { readHeadParents } from './readHeadParents';
import { getErrorMessage } from '../getErrorMessage';

export async function classifyHeadCommit(
    prHeadSha: string,
): Promise<{ kind: 'pull-request' } | { kind: 'other'; sha: string } | { kind: 'unknown' }> {
    try {
        const sha = (await cmd([], 'rev-parse', 'HEAD')).trim();
        if (sha === prHeadSha) {
            return { kind: 'pull-request' };
        }
        const parents = await readHeadParents();
        if (parents.length >= 2 && parents.includes(prHeadSha)) {
            return { kind: 'pull-request' };
        }
        return { kind: 'other', sha };
    } catch (err) {
        core.debug(`Could not inspect the checked-out commit: ${getErrorMessage(err)}`);
        return { kind: 'unknown' };
    }
}
