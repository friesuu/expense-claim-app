import { useParams } from 'react-router';

export function ClaimDetailsPage() {
  const { claimId } = useParams();
  return <h2>Claim {claimId} (Part 5)</h2>;
}