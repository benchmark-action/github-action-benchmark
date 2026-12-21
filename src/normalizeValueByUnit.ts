import { canonicalizeUnit } from './canonicalizeUnit';

// Returns the number of steps between the units in the same scale, or undefined when they cannot be converted
function unitIndexDiff(prevUnit: string, currentUnit: string): number | undefined {
    const prev = canonicalizeUnit(prevUnit);
    const current = canonicalizeUnit(currentUnit);
    for (const units of SUPPORTED_UNITS) {
        const prevUnitIndex = units.indexOf(prev);
        const currentUnitIndex = units.indexOf(current);

        if (prevUnitIndex >= 0 && currentUnitIndex >= 0) {
            return prevUnitIndex - currentUnitIndex;
        }
    }

    return undefined;
}

export function areUnitsConvertible(prevUnit: string, currentUnit: string): boolean {
    return unitIndexDiff(prevUnit, currentUnit) !== undefined;
}

export function normalizeValueByUnit(prevUnit: string, currentUnit: string, value: number): number {
    const unitDiff = unitIndexDiff(prevUnit, currentUnit);
    return unitDiff === undefined ? value : value * UNIT_CONVERSION_MULTIPLIER ** unitDiff;
}

const UNIT_CONVERSION_MULTIPLIER = 1000;
const TIME_UNITS = ['s', 'ms', 'us', 'ns'];
const ITER_UNITS = TIME_UNITS.map((unit) => `${unit}/iter`);
const OPS_PER_TIME_UNIT = [...TIME_UNITS].reverse().map((unit) => `ops/${unit}`);
const SUPPORTED_UNITS = [TIME_UNITS, ITER_UNITS, OPS_PER_TIME_UNIT];
