import type { ToolOptions } from '../toolOptions/toolOptionsSchema';
import { parsePytestDatetime } from './parsePytestDatetime';

export function getPytestRunTime(output: string, options: ToolOptions['pytest']): number | undefined {
    if (!options.useCommitInfo) {
        return undefined;
    }
    const json: { datetime?: unknown } = JSON.parse(output);
    return parsePytestDatetime(json.datetime);
}
