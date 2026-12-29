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

// The single source of truth for the 'tool-options' input: tool name -> option name -> type and default.
// Option names are kebab-case in the input and camelCase in Config.toolOptions.
export const TOOL_OPTIONS_SCHEMA = defineToolOptionsSchema({
    go: {
        'force-package-suffix': { type: 'boolean', default: false },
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

// An option value as given in the input, keyed by its kebab-case name
export type RawOptionValue = boolean | string;
