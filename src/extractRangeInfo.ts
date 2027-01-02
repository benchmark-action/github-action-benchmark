export function extractRangeInfo(range: string | undefined): { prefix: string; value: number } | undefined {
    if (!range) {
        return undefined;
    }

    // Custom benchmarks can supply an absolute range without a ± prefix.
    if (/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(range.trim())) {
        const value = Number(range);
        return Number.isFinite(value) ? { prefix: '', value } : undefined;
    }

    const matches = range.match(/(?<prefix>(\+-|±)\s*)(?<value>\d.*)/);

    if (!matches || !matches.groups) {
        return undefined;
    }

    const valueString = matches.groups.value;

    const value = Number(valueString);

    if (isNaN(value)) {
        return undefined;
    }

    return {
        value,
        prefix: matches.groups.prefix ?? '',
    };
}
