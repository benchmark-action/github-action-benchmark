import { BenchmarkResult } from './extract';
import { normalizeValueByUnit } from './normalizeValueByUnit';
import { extractRangeInfo } from './extractRangeInfo';

export function normalizeBenchmarkResult(
    prevBenchResult: BenchmarkResult | undefined | null,
    currentBenchResult: BenchmarkResult,
): BenchmarkResult {
    if (!prevBenchResult) {
        return currentBenchResult;
    }

    const prevUnit = prevBenchResult.unit;
    const currentUnit = currentBenchResult.unit;
    const currentRange = currentBenchResult.range;
    const currentRangeInfo = extractRangeInfo(currentRange);

    const normalizedValue = normalizeValueByUnit(prevUnit, currentUnit, currentBenchResult.value);
    const normalizedUnit = currentBenchResult.value !== normalizedValue ? prevUnit : currentUnit;
    let range = currentRange;
    if (currentRangeInfo && normalizedUnit !== currentUnit) {
        const value = normalizeValueByUnit(normalizedUnit, currentUnit, currentRangeInfo.value);
        if (Number.isFinite(value)) {
            range = `${currentRangeInfo.prefix}${value}`;
        }
    }

    return {
        ...currentBenchResult,
        value: normalizedValue,
        unit: normalizedUnit,
        range,
    };
}
