import { benchmarkSourceNote, workloadChange } from '../src/benchmarkSource';

describe('benchmark source changes', () => {
    const file = 'diff --git a/bench b/bench\n--- a/bench\n+++ b/bench\n';
    it('reports current coordinates and keeps source text out of the comment', () => {
        const note = workloadChange(file + '@@ -5,2 +5,2 @@\n\n-old\n+++counter');
        expect(note).toContain('current line 6');
        expect(note).not.toContain('counter');
    });
    it('uses baseline coordinates for deletions', () => {
        expect(workloadChange(file + '@@ -3 +2,0 @@\n-old')).toContain('baseline line 3');
    });
    it('skips empty, binary and multi-file patches', () => {
        expect(workloadChange('')).toBe('');
        expect(workloadChange(file + 'Binary files differ')).toBe('');
        expect(workloadChange(file + file + '@@ -0,0 +1 @@\n+new')).toBe('');
    });
    it('keeps the alert intact for unavailable or invalid revisions', async () => {
        expect(await benchmarkSourceNote('bench', '--help', 'b'.repeat(40))).toBe('');
        expect(await benchmarkSourceNote('bench', 'a'.repeat(40), 'b'.repeat(40))).toBe('');
    });
});
