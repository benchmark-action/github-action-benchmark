/** @type {import('ts-jest/dist/types').InitialOptionsTsJest} */
module.exports = {
    globals: {
        'ts-jest': {
            tsconfig: 'tsconfig.spec.json',
        },
    },
    preset: 'ts-jest',
    transformIgnorePatterns: ['node_modules/(?!@mattbusel/throng-review/)'],
    transform: { '^.+\\.mjs$': '<rootDir>/esmTransformer.js' },
    testEnvironment: 'node',
};
