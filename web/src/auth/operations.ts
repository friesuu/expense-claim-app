import { graphql } from '../gql';

export const LoginMutation = graphql(`
    mutation Login ($input: LoginInput!) {
        login(input: $input) {
            userId
            name
            role
        }
    }
`);

export const LogoutMutation = graphql (`
    mutation Logout {
        logout
    }    
`)

export const MeQuery = graphql(`
  query Me {
    me {
      userId
      name
      role
    }
  }
`);