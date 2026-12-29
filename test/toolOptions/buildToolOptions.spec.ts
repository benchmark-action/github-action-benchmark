import { strict as A } from 'assert';
import { buildToolOptions } from '../../src/toolOptions/buildToolOptions';

const defaults = {
    go: { forcePackageSuffix: false },
    benchmarkdotnet: { timeUnit: 'ns' },
    pytest: { useCommitInfo: false },
};

describe('buildToolOptions()', () => {
    it('fills in the defaults of every tool', () => {
        A.deepEqual(buildToolOptions('go', new Map()), defaults);
        A.deepEqual(buildToolOptions('cargo', new Map()), defaults);
    });

    it('applies the given options to the current tool', () => {
        A.deepEqual(buildToolOptions('go', new Map([['force-package-suffix', true]])), {
            ...defaults,
            go: { forcePackageSuffix: true },
        });
    });

    it('keeps the defaults of the other tools', () => {
        A.deepEqual(buildToolOptions('cargo', new Map([['force-package-suffix', true]])), defaults);
    });

    it('turns kebab-case keys into camelCase', () => {
        const options = buildToolOptions('go', new Map([['force-package-suffix', true]]));
        A.deepEqual(Object.keys(options.go), ['forcePackageSuffix']);
    });

    it('does not copy through an unknown key', () => {
        A.deepEqual(buildToolOptions('go', new Map([['unknown-key', true]])), defaults);
    });

    it('applies the benchmarkdotnet time unit', () => {
        A.deepEqual(buildToolOptions('benchmarkdotnet', new Map([['time-unit', 'ms']])), {
            ...defaults,
            benchmarkdotnet: { timeUnit: 'ms' },
        });
    });

    it('keeps the benchmarkdotnet time unit default for other tools', () => {
        A.deepEqual(buildToolOptions('go', new Map([['time-unit', 'ms']])), defaults);
    });

    it('applies the pytest use-commit-info option', () => {
        A.deepEqual(buildToolOptions('pytest', new Map([['use-commit-info', true]])), {
            ...defaults,
            pytest: { useCommitInfo: true },
        });
    });

    it('keeps the pytest use-commit-info default for other tools', () => {
        A.deepEqual(buildToolOptions('benchmarkdotnet', new Map([['use-commit-info', true]])), defaults);
    });
});
