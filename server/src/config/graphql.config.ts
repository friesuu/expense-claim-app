import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import type { Request, Response } from 'express';

export function graphqlConfig(): ApolloDriverConfig {
  return {
    driver: ApolloDriver,
    // Build the GraphQL schema from our TypeScript classes and save it here.
    // The web app's code generator reads this file later (Step 7).
    autoSchemaFile: 'src/schema.gql',
    sortSchema: true,
    // A test page at http://localhost:3000/graphql
    graphiql: true,
    // Give every resolver and guard access to the HTTP request (for the x-user-id header)
    context: ({ req, res }: { req: Request; res: Response }) => ({ req, res }),
  };
}
