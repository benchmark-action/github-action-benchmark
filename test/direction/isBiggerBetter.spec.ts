import { isBiggerBetter } from '../../src/direction/isBiggerBetter';
import { ToolType } from '../../src/config';

const UNIT_DRIVEN_TOOLS: ToolType[] = [
    'cargo',
    'go',
    'benchmarkjs',
    'benchmarkluau',
    'pytest',
    'googlecpp',
    'catch2',
    'julia',
    'jmh',
    'benchmarkdotnet',
];

describe('isBiggerBetter', () => {
    describe.each(UNIT_DRIVEN_TOOLS)('with tool %p', (tool) => {
        it.each(['ops/s', 'ops/ms', 'iter/sec', 'MB/s'])('treats rate unit %p as bigger-is-better', (unit) => {
            expect(isBiggerBetter(tool, unit)).toBe(true);
        });

        it.each(['ns', 'ms', 'ns/iter', 'ns/op', 's/op'])('treats time unit %p as smaller-is-better', (unit) => {
            expect(isBiggerBetter(tool, unit)).toBe(false);
        });
    });

    it.each([
        ['cargo', false],
        ['go', false],
        ['benchmarkjs', true],
        ['benchmarkluau', false],
        ['pytest', true],
        ['googlecpp', false],
        ['catch2', false],
        ['julia', false],
        ['jmh', false],
        ['benchmarkdotnet', false],
    ] as const)('falls back to the default of %p for units that are neither rate nor time', (tool, expected) => {
        for (const unit of ['B/op', 'allocs/op', 'auxMetricUnits', '']) {
            expect(isBiggerBetter(tool, unit)).toBe(expected);
        }
    });

    it.each(['ops/s', 'ns/op', 'B/op', ''])('keeps customBiggerIsBetter bigger-is-better for %p', (unit) => {
        expect(isBiggerBetter('customBiggerIsBetter', unit)).toBe(true);
    });

    it.each(['ops/s', 'ns/op', 'B/op', ''])('keeps customSmallerIsBetter smaller-is-better for %p', (unit) => {
        expect(isBiggerBetter('customSmallerIsBetter', unit)).toBe(false);
    });
});
