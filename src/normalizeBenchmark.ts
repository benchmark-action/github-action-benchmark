import { Benchmark, BenchmarkResult } from './extract';
import { normalizeBenchmarkResult } from './normalizeBenchmarkResult';

export function normalizeBenchmark(history: Benchmark[], currentBench: Benchmark): Benchmark {
    const pending = new Set(currentBench.benches.map((result) => result.name));
    const latest = new Map<string, BenchmarkResult>();
    for (let i = history.length - 1; i >= 0 && pending.size > 0; i--) {
        for (const result of history[i].benches) {
            if (pending.delete(result.name)) {
                latest.set(result.name, result);
            }
        }
    }

    return {
        ...currentBench,
        benches: currentBench.benches.map((result) => normalizeBenchmarkResult(latest.get(result.name), result)),
    };
}
