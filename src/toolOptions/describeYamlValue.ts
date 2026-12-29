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
    if (typeof value === 'object') {
        return 'a mapping';
    }
    return `${typeof value} ${JSON.stringify(value)}`;
}
