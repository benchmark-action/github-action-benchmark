import { strict as A } from 'assert';
import { resolveGoForcePackageSuffix } from '../../src/toolOptions/resolveGoForcePackageSuffix';

describe('resolveGoForcePackageSuffix()', () => {
    it('sets the option to true', () => {
        A.equal(resolveGoForcePackageSuffix('go', new Map(), true).get('force-package-suffix'), true);
    });

    it('sets the option to false', () => {
        A.equal(resolveGoForcePackageSuffix('go', new Map(), false).get('force-package-suffix'), false);
    });

    it('leaves the option unset when the alias is not set', () => {
        A.equal(resolveGoForcePackageSuffix('go', new Map(), undefined).has('force-package-suffix'), false);
    });

    it('keeps the option from tool-options when the alias is not set', () => {
        const given = new Map([['force-package-suffix', true]]);
        A.equal(resolveGoForcePackageSuffix('go', given, undefined).get('force-package-suffix'), true);
    });

    it('is accepted when it agrees with tool-options', () => {
        const given = new Map([['force-package-suffix', true]]);
        A.equal(resolveGoForcePackageSuffix('go', given, true).get('force-package-suffix'), true);
    });

    it('throws when it disagrees with tool-options', () => {
        const given = new Map([['force-package-suffix', false]]);
        A.throws(
            () => resolveGoForcePackageSuffix('go', given, true),
            /'go-force-package-suffix' input \(true\) and 'tool-options\.go\.force-package-suffix' \(false\) disagree/,
        );
    });

    it('is ignored for other tools, as before', () => {
        A.equal(resolveGoForcePackageSuffix('cargo', new Map(), true).has('force-package-suffix'), false);
    });

    it('does not change the given options', () => {
        const given = new Map();
        resolveGoForcePackageSuffix('go', given, true);
        A.equal(given.size, 0);
    });
});
