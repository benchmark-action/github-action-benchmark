import type { ToolType } from '../config';
import { RawOptionValue } from './toolOptionsSchema';

export function resolveGoForcePackageSuffix(
    tool: ToolType,
    given: ReadonlyMap<string, RawOptionValue>,
    aliasValue: boolean | undefined,
): Map<string, RawOptionValue> {
    const resolved = new Map(given);
    if (aliasValue === undefined || tool !== 'go') {
        return resolved;
    }
    const optionValue = given.get('force-package-suffix');
    if (optionValue !== undefined && optionValue !== aliasValue) {
        throw new Error(
            `'go-force-package-suffix' input (${aliasValue}) and 'tool-options.go.force-package-suffix' (${optionValue}) disagree. 'go-force-package-suffix' is deprecated: remove it and keep 'tool-options.go.force-package-suffix'`,
        );
    }
    resolved.set('force-package-suffix', aliasValue);
    return resolved;
}
