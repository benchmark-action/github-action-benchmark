import { execFile } from 'child_process';
import { promisify } from 'util';
import { patchCoordinates } from '@mattbusel/throng-review/coordinates';

const fullSha = /^[a-f0-9]{40}$/i;

export async function benchmarkSourceNote(file: string, base: string, head: string): Promise<string> {
    if (!fullSha.test(base) || !fullSha.test(head)) return '';
    try {
        const env = { ...process.env };
        env.GIT_NO_LAZY_FETCH = '1';
        const { stdout } = await promisify(execFile)(
            'git',
            [
                'diff',
                '--no-ext-diff',
                '--no-textconv',
                '--no-color',
                '--unified=0',
                base,
                head,
                '--',
                `:(top,literal)${file}`,
            ],
            { env },
        );
        return workloadChange(stdout);
    } catch {
        // Shallow checkouts may not include the baseline. Keep the original alert.
        return '';
    }
}

export function workloadChange(diff: string): string {
    if ((diff.match(/^diff --git /gm) ?? []).length !== 1) return '';
    let removed: number | undefined;
    const note = '\n\nThe configured benchmark source changed. Check that both runs measured the same workload.';
    for (const row of patchCoordinates(diff)) {
        if (row.type === 'added') return `${note} First addition at current line ${row.newLine}.`;
        if (row.type === 'removed') removed ??= row.oldLine;
    }
    return removed ? `${note} First deletion at baseline line ${removed}.` : '';
}
