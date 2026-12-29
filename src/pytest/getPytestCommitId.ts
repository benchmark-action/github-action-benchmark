/* eslint-disable @typescript-eslint/naming-convention */
import type { ToolOptions } from '../toolOptions/toolOptionsSchema';

const RE_FULL_COMMIT_ID = /^[0-9a-f]{40}$/i;

export function getPytestCommitId(output: string, options: ToolOptions['pytest']): string | undefined {
    if (!options.useCommitInfo) {
        return undefined;
    }
    const json: { commit_info?: { id?: unknown } | null } = JSON.parse(output);
    const id = json.commit_info?.id;
    return typeof id === 'string' && RE_FULL_COMMIT_ID.test(id) ? id.toLowerCase() : undefined;
}
