import type { ToolType } from '../config';
import { RawOptionValue, TOOL_OPTIONS_SCHEMA, ToolOptions, ToolOptionsSchema } from './toolOptionsSchema';

function camelCase(name: string): string {
    return name.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
}

// Every tool's options with defaults applied, overridden by the options given for the current tool.
export function buildToolOptions(tool: ToolType, given: ReadonlyMap<string, RawOptionValue>): ToolOptions {
    const schemas: ToolOptionsSchema = TOOL_OPTIONS_SCHEMA;
    const options: Record<string, Record<string, RawOptionValue>> = {};
    for (const [schemaTool, schema] of Object.entries(schemas)) {
        const values: Record<string, RawOptionValue> = {};
        for (const [key, spec] of Object.entries(schema ?? {})) {
            const value = schemaTool === tool ? given.get(key) : undefined;
            values[camelCase(key)] = value ?? spec.default;
        }
        options[schemaTool] = values;
    }
    return options as ToolOptions;
}
