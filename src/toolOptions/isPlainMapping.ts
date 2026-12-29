// Only plain objects. YAML tags like !!set or !!omap produce a Set or a Map, which have no own entries
export function isPlainMapping(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && Object.getPrototypeOf(value) === Object.prototype;
}
