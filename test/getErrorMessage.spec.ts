import { getErrorMessage } from '../src/getErrorMessage';

describe('getErrorMessage()', () => {
    it('returns the message of an Error', () => {
        expect(getErrorMessage(new SyntaxError('unexpected token'))).toBe('unexpected token');
    });

    it('converts a thrown value that is not an Error to a string', () => {
        expect(getErrorMessage('plain string')).toBe('plain string');
    });
});
