import * as core from '@actions/core';
import type { BenchmarkResult } from '../extract';

export function extractLuauBenchmarkResult(output: string): BenchmarkResult[] {
    const results: BenchmarkResult[] = [];

    for (const line of output.split(/\n/)) {
        if (!line.startsWith('SUCCESS')) continue;

        const match = line.match(SUCCESS_LINE);
        if (!match) {
            core.warning(`Skipped a benchmarkluau result that could not be parsed: ${line.trim()}`);
            continue;
        }

        const [, name, value, unit, range, extra] = match;
        results.push({ name, value: parseFloat(value), unit, range: `±${range}`, extra });
    }

    return results;
}

const SUCCESS_LINE =
    /^SUCCESS\s*:\s+(\S.*?)\s*:\s+(\d+(?:\.\d+)?(?:e[+-]?\d+)?)(\D*?)\s+\+\/-\s+(\d+(?:\.\d+)?%)\s+on\s+(\S.*?)(?:\s+\(.*\))?\s*$/i;
