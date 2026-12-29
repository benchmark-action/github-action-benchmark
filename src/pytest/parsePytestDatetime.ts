const RE_DATETIME = /^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}:\d{2}(?:\.\d+)?(Z|[+-]\d{2}:\d{2})?$/;

export function parsePytestDatetime(datetime: unknown): number | undefined {
    const match = typeof datetime === 'string' ? RE_DATETIME.exec(datetime) : null;
    if (match === null) {
        return undefined;
    }
    const [timestamp, calendarDate, timezone] = match;
    if (!isCalendarDate(calendarDate)) {
        return undefined;
    }
    // Older pytest-benchmark versions write UTC without a designator, which Date.parse() reads as local time
    const time = Date.parse(timezone === undefined ? `${timestamp}Z` : timestamp);
    return Number.isNaN(time) ? undefined : time;
}

// Date.parse() rolls impossible dates like 2019-02-30 over into the next month
function isCalendarDate(date: string): boolean {
    const time = Date.parse(`${date}T00:00:00Z`);
    return !Number.isNaN(time) && new Date(time).toISOString().startsWith(date);
}
