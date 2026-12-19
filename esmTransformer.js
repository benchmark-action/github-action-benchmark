const ts = require('typescript');

// Jest runs tests in CommonJS, while the production Node 24 loader handles ESM directly.
module.exports = {
    process(source) {
        const { outputText } = ts.transpileModule(source, {
            compilerOptions: { target: ts.ScriptTarget.ES2019, module: ts.ModuleKind.CommonJS },
        });
        return { code: outputText };
    },
};
