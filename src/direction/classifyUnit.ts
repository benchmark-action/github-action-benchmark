import { canonicalizeUnit } from '../canonicalizeUnit';

export function classifyUnit(unit: string): 'rate' | 'time' | undefined {
    const canonical = canonicalizeUnit(unit);
    if (RATE_UNIT.test(canonical)) {
        return 'rate';
    }
    if (TIME_UNIT.test(canonical)) {
        return 'time';
    }
    return undefined;
}

const TIME = '(?:s|sec|seconds?|ms|us|ns|min|h)';
const RATE_UNIT = new RegExp(`^[^/\\s]+\\s*/\\s*${TIME}$`);
const TIME_UNIT = new RegExp(`^${TIME}(?:\\s*/\\s*[^/\\s]+)?$`);
