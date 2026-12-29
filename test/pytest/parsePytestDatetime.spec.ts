import { strict as A } from 'assert';
import { parsePytestDatetime } from '../../src/pytest/parsePytestDatetime';

describe('parsePytestDatetime()', () => {
    it.each([
        ['without a timezone, as UTC', '2019-11-17T02:22:16.817862', Date.UTC(2019, 10, 17, 2, 22, 16, 817)],
        ['with a UTC offset', '2019-11-17T02:22:16.817862+00:00', Date.UTC(2019, 10, 17, 2, 22, 16, 817)],
        ['with Z', '2019-11-17T02:22:16Z', Date.UTC(2019, 10, 17, 2, 22, 16)],
        ['with a positive offset', '2019-11-17T11:22:16.817+09:00', Date.UTC(2019, 10, 17, 2, 22, 16, 817)],
        ['with a negative offset', '2019-11-16T21:22:16-05:00', Date.UTC(2019, 10, 17, 2, 22, 16)],
        ['without a fraction', '2019-11-17T02:22:16', Date.UTC(2019, 10, 17, 2, 22, 16)],
        ['on a leap day', '2020-02-29T02:22:16.817862', Date.UTC(2020, 1, 29, 2, 22, 16, 817)],
    ])('parses a timestamp %s', (_, datetime, expected) => {
        A.equal(parsePytestDatetime(datetime), expected);
    });

    it.each([
        ['undefined', undefined],
        ['null', null],
        ['a number', 2019],
        ['a list holding a timestamp', ['2019-11-17T02:22:16.817862']],
        ['an object', { date: '2019-11-17' }],
        ['an empty string', ''],
        ['a word', 'yesterday'],
        ['a bare number string', '1'],
        ['a date without a time', '2019-11-17'],
        ['a time without seconds', '2019-11-17T02:22'],
        ['a timestamp with trailing text', '2019-11-17T02:22:16.817862 UTC'],
        ['an offset without a colon', '2019-11-17T02:22:16+0900'],
        ['an impossible time', '2019-11-17T25:00:00Z'],
        ['an impossible month', '2019-13-01T02:22:16Z'],
        ['an impossible calendar date', '2019-02-30T02:22:16Z'],
        ['an impossible calendar date without a timezone', '2019-02-29T02:22:16.817862'],
        ['an impossible calendar date with an offset', '2019-04-31T11:22:16+09:00'],
    ])('rejects %s', (_, datetime) => {
        A.equal(parsePytestDatetime(datetime), undefined);
    });
});
