import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';

export function graphqlConfig(): ApolloDriverConfig {
  return {
    driver: ApolloDriver,
    // Build the GraphQL schema from our TypeScript classes and save it here.
    // The web app's code generator reads this file later (Step 7).
    autoSchemaFile: 'src/schema.gql',
    sortSchema: true,
    // A test page at http://localhost:3000/graphql
    graphiql: true,
  };
}
