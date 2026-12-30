import * as core from '@actions/core';
import { extractLuauBenchmarkResult } from '../../src/luau/extractLuauBenchmarkResult';
import { normalizeBenchmarkResult } from '../../src/normalizeBenchmarkResult';

describe('extractLuauBenchmarkResult()', () => {
    let warning: jest.SpyInstance;

    beforeEach(() => {
        warning = jest.spyOn(core, 'warning').mockImplementation(() => undefined);
    });

    afterEach(() => {
        warning.mockRestore();
    });

    it.each([
        ['15.041ms', 15.041, 'ms'],
        ['1.973ms', 1.973, 'ms'],
        ['0.721181ms', 0.721181, 'ms'],
        ['1.70062e+06ms', 1700620, 'ms'],
        ['5ms', 5, 'ms'],
        ['3.142Mcyc', 3.142, 'Mcyc'],
        ['12.500Minstr', 12.5, 'Minstr'],
    ])('splits %s into value and unit', (text, value, unit) => {
        expect(extractLuauBenchmarkResult(`SUCCESS: base64    :    ${text} +/-  0.636% on luau`)).toEqual([
            { name: 'base64', value, unit, range: '±0.636%', extra: 'luau' },
        ]);
        expect(warning).not.toHaveBeenCalled();
    });

    it.each(['n-body-oop classes', 'chess with classes'])('keeps the spaces in the name "%s"', (name) => {
        const line = `SUCCESS: ${name.padEnd(40)}:  101.122ms +/-  0.000% on luau`;
        expect(extractLuauBenchmarkResult(line)).toEqual([
            { name, value: 101.122, unit: 'ms', range: '±0.000%', extra: 'luau' },
        ]);
    });

    it('extracts the short format', () => {
        expect(extractLuauBenchmarkResult('SUCCESS: map-O0 : 0.721181ms +/- 0% on luau-compile')).toEqual([
            { name: 'map-O0', value: 0.721181, unit: 'ms', range: '±0%', extra: 'luau-compile' },
        ]);
    });

    it.each([
        ['luau -O2', 'luau -O2'],
        ['luau ( +1.234%, likely better)', 'luau'],
        ['luau -O2 ( -1.234%, )', 'luau -O2'],
    ])('extracts the VM from "on %s"', (vm, extra) => {
        const line = `SUCCESS: chess : 69.560ms +/- 0.212% on ${vm}`;
        expect(extractLuauBenchmarkResult(line)).toEqual([
            { name: 'chess', value: 69.56, unit: 'ms', range: '±0.212%', extra },
        ]);
    });

    it('accepts CRLF line endings', () => {
        const output = 'SUCCESS: a : 1ms +/- 0% on luau\r\nSUCCESS: b : 2ms +/- 0% on luau\r\n';
        expect(extractLuauBenchmarkResult(output)).toEqual([
            { name: 'a', value: 1, unit: 'ms', range: '±0%', extra: 'luau' },
            { name: 'b', value: 2, unit: 'ms', range: '±0%', extra: 'luau' },
        ]);
    });

    it.each([
        'SUCCESS',
        'SUCCESS: chess :',
        'SUCCESS: chess : nanms +/- 0% on luau',
        'SUCCESS: chess : .ms +/- 0% on luau',
        'SUCCESS: chess : 1.973ms',
    ])('skips "%s" with a warning', (line) => {
        const output = `${line}\nSUCCESS: life : 85.089ms +/- 0.187% on luau`;
        expect(extractLuauBenchmarkResult(output)).toEqual([
            { name: 'life', value: 85.089, unit: 'ms', range: '±0.187%', extra: 'luau' },
        ]);
        expect(warning).toHaveBeenCalledTimes(1);
        expect(warning).toHaveBeenCalledWith(expect.stringContaining(line));
    });

    it('does not rescale a new ms result against a stored 9ms result', () => {
        const [current] = extractLuauBenchmarkResult('SUCCESS: chess : 9.512ms +/- 0.212% on luau');
        const stored = { name: 'chess', value: 9.733, unit: '9ms', range: '±0.187%', extra: 'luau' };
        expect(normalizeBenchmarkResult(stored, current)).toEqual({
            name: 'chess',
            value: 9.512,
            unit: 'ms',
            range: '±0.212%',
            extra: 'luau',
        });
    });
});
