import { classifyUnit } from '../../src/direction/classifyUnit';

describe('classifyUnit', () => {
    it.each([
        'ops/s',
        'ops/ms',
        'ops/us',
        'ops/µs',
        'ops/μs',
        'ops/ns',
        'ops/sec',
        'ops/second',
        'ops/seconds',
        'ops/min',
        'ops/h',
        'iter/sec',
        'MB/s',
        'B/s',
        'req/s',
        'x/sec',
        'OPS/S',
        ' ops / s ',
    ])('classifies %p as a rate', (unit) => {
        expect(classifyUnit(unit)).toBe('rate');
    });

    it.each([
        'ns',
        'us',
        'µs',
        'μs',
        'ms',
        's',
        'sec',
        'seconds',
        'min',
        'h',
        'ns/iter',
        'us/iter',
        'ns/op',
        'us/op',
        'ms/op',
        's/op',
        'NS/OP',
    ])('classifies %p as a time', (unit) => {
        expect(classifyUnit(unit)).toBe('time');
    });

    it.each([
        'B/op',
        'allocs/op',
        'auxMetricUnits',
        'cycles/iter',
        'Megabytes',
        'Percent',
        '',
        'ns/op\t 229.35 MB/s\t       0 B/op\t       0 allocs/op',
    ])('leaves %p unclassified', (unit) => {
        expect(classifyUnit(unit)).toBeUndefined();
    });
});
