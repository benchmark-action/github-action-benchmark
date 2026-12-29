// Describes a parsed YAML value for error messages
export function describeYamlValue(value: unknown): string {
    if (value === null) {
        return 'null';
    }
    if (Array.isArray(value)) {
        return 'a list';
    }
    if (value instanceof Set) {
        return 'a set';
    }
    if (value instanceof Map) {
        return 'a Map';
    }
    if (typeof value === 'object') {
        return 'a mapping';
    }
    if (typeof value === 'number') {
        // String() keeps Infinity and NaN, which JSON.stringify turns into null
        return `number ${String(value)}`;
    }
    return `${typeof value} ${JSON.stringify(value)}`;
}
