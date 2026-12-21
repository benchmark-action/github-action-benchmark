import type { ToolType } from '../config';

interface BooleanOptionSpec {
    readonly type: 'boolean';
    readonly default: boolean;
}
interface EnumOptionSpec {
    readonly type: 'enum';
    readonly values: readonly string[];
    readonly default: string;
}
export type OptionSpec = BooleanOptionSpec | EnumOptionSpec;
export type ToolOptionsSchema = Partial<Record<ToolType, Readonly<Record<string, OptionSpec>>>>;

function defineToolOptionsSchema<S extends ToolOptionsSchema>(schema: S): S {
    return schema;
}

export const TOOL_OPTIONS_SCHEMA = defineToolOptionsSchema({
    go: {
        'force-package-suffix': { type: 'boolean', default: false },
    },
    benchmarkdotnet: {
        // BenchmarkDotNet's JSON output is always in nanoseconds; results are converted to this unit
        'time-unit': { type: 'enum', values: ['ns', 'us', 'ms', 's'], default: 'ns' },
    },
    pytest: {
        // Store the commit and time recorded in pytest-benchmark's output instead of the triggering commit
        'use-commit-info': { type: 'boolean', default: false },
    },
} as const);

type CamelCase<S extends string> = S extends `${infer H}-${infer T}` ? `${H}${Capitalize<CamelCase<T>>}` : S;
type OptionValue<S> = S extends { readonly type: 'boolean' }
    ? boolean
    : S extends { readonly type: 'enum'; readonly values: ReadonlyArray<infer V> }
    ? V
    : never;
type Schema = typeof TOOL_OPTIONS_SCHEMA;
export type ToolOptions = {
    [T in keyof Schema]: { [K in keyof Schema[T] as CamelCase<K & string>]: OptionValue<Schema[T][K]> };
};

export const BENCHMARKDOTNET_TIME_UNITS = TOOL_OPTIONS_SCHEMA.benchmarkdotnet['time-unit'].values;
export type BenchmarkDotnetTimeUnit = ToolOptions['benchmarkdotnet']['timeUnit'];

export type RawOptionValue = boolean | string;
