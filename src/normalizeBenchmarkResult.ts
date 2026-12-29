import { BenchmarkResult } from './extract';
import { areUnitsConvertible, normalizeValueByUnit } from './normalizeValueByUnit';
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

    // A range which is neither absent, '± <number>' nor relative ('...%') cannot be converted.
    // Keep the result in its own unit so its range never ends up in a different unit than its value
    const isRangeConvertible = !currentRange || currentRangeInfo !== undefined || /%\s*$/.test(currentRange);
    if (!isRangeConvertible) {
        return currentBenchResult;
    }

    const normalizedValue = normalizeValueByUnit(prevUnit, currentUnit, currentBenchResult.value);
    const normalizedUnit = areUnitsConvertible(prevUnit, currentUnit) ? prevUnit : currentUnit;
    const normalizedRangeInfo = currentRangeInfo
        ? {
              prefix: currentRangeInfo.prefix,
              value: normalizeValueByUnit(prevUnit, currentUnit, currentRangeInfo.value),
          }
        : undefined;

    return {
        ...currentBenchResult,
        value: normalizedValue,
        unit: normalizedUnit,
        range: normalizedRangeInfo ? `${normalizedRangeInfo.prefix}${normalizedRangeInfo.value}` : currentRange,
    };
}
