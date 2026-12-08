import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  // The schema Nest writes from your server code
  schema: '../server/src/schema.gql',
  // Where your queries are written
  documents: ['src/**/*.{ts,tsx}'],
  // Generate a typed graphql() function into src/gql/
  generates: {
  './src/gql/': {
    preset: 'client',
    // Write "import type" for types, as verbatimModuleSyntax requires
    config: {
        useTypeImports: true,
        // Plain string unions instead of TypeScript enums (the Vite template doesn't allow enums)
        enumsAsTypes: true,
        // The server sends dates as ISO text, e.g. "2026-12-08T04:12:00.000Z"
        scalars: { DateTime: 'string' },
    },
  },
},
  ignoreNoDocuments: true,
};

export default config;