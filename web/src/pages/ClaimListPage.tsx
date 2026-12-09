import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router';
import { useQuery } from '@apollo/client/react';
import {
  Alert,
  Button,
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography,
  type SelectChangeEvent,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import BigNumber from 'bignumber.js';
import { graphql } from '../gql';
import type { ClaimListQuery, ClaimStatus } from '../gql/graphql';
import { StatusChip } from '../components/StatusChip';
import { formatDateTime, formatMoney } from '../format';

// The claims this user may see (the server applies rule 1), optionally one status only.
const claimListQuery = graphql(`
  query ClaimList($status: ClaimStatus) {
    claims(status: $status) {
      claimId
      title
      status
      total
      createdAt
      owner {
        userId
        name
      }
    }
  }
`);

// The type of one row, taken straight from the query's generated type
type ClaimRow = ClaimListQuery['claims'][number];

const STATUSES: ClaimStatus[] = ['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'];

const columns: GridColDef<ClaimRow>[] = [
  {
    field: 'title',
    headerName: 'Title',
    flex: 2,
    valueGetter: (_value, row) => row.title ?? '(No title)',
  },
  {
    field: 'owner',
    headerName: 'Made by',
    flex: 1,
    valueGetter: (_value, row) => row.owner.name,
  },
  {
    field: 'status',
    headerName: 'Status',
    width: 180,
    renderCell: (params) => <StatusChip status={params.row.status} />,
  },
  {
    field: 'total',
    headerName: 'Total',
    width: 130,
    align: 'right',
    headerAlign: 'right',
    valueFormatter: (value: string) => formatMoney(value),
    // Sort as exact numbers, not as text ("9.00" must come before "10.00")
    sortComparator: (a: string, b: string) => new BigNumber(a).comparedTo(b) ?? 0,
  },
  {
    field: 'createdAt',
    headerName: 'Created',
    width: 140,
    valueFormatter: (value: string) => formatDateTime(value),
  },
];

export function ClaimListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // The status filter lives in the address (?status=SUBMITTED), so refresh and Back keep it
  const status = STATUSES.find((s) => s === searchParams.get('status'));

  const { data, loading, error } = useQuery(claimListQuery, {
    variables: { status },
    fetchPolicy: 'cache-and-network',
  });

  function handleStatusChange(event: SelectChangeEvent) {
    const value = event.target.value;
    setSearchParams(value ? { status: value } : {});
  }

  return (
    <Stack spacing={2}>
      {/* <Stack direction="row" sx = {{alignItems: "center", justifyContent: "space-between"}}>
        <Typography variant="h5" component="h1">
          Claims
        </Typography>

        <FormControl size="small" sx={{ minWidth: 220 }}>
          <InputLabel id="status-filter-label">Status</InputLabel>
          <Select
            labelId="status-filter-label"
            label="Status"
            value={status ?? ''}
            onChange={handleStatusChange}
          >
            <MenuItem value="">All</MenuItem>
            {STATUSES.map((s) => (
              <MenuItem key={s} value={s}>
                <StatusChip status={s} /> 
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Stack> */}

      <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
        <Typography variant="h5" component="h1" sx={{ flexGrow: 1 }}>
          Claims
        </Typography>
        <FormControl size="small" sx={{ minWidth: 220 }}>
          <InputLabel id="status-filter-label">Status</InputLabel>
            <Select
              labelId="status-filter-label"
              label="Status"
              value={status ?? ''}
              onChange={handleStatusChange}
            >
              <MenuItem value="">All</MenuItem>
              {STATUSES.map((s) => (
                <MenuItem key={s} value={s}>
                  <StatusChip status={s} /> 
                </MenuItem>
              ))}
            </Select>
        </FormControl>
        <Button
          component={RouterLink}
          to="/claims/new"
          state={{ claimsSearch: searchParams.toString() }}
          variant="contained"
        >
          New claim
        </Button>
      </Stack>

      {error ? (
        // Our server's messages are written for users, e.g. 'Choose a user in the "Use as" box.'
        <Alert severity="info">{error.message}</Alert>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <DataGrid
            rows={data?.claims ?? []}
            columns={columns}
            getRowId={(row) => row.claimId}
            loading={loading}
            onRowClick={(params) => navigate(`/claims/${params.row.claimId}`, { state: { claimsSearch: searchParams.toString() }, }) }
            disableRowSelectionOnClick
            initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
            pageSizeOptions={[10, 25, 50]}
            sx={{ '& .MuiDataGrid-row': { cursor: 'pointer' } }}
          />
        </Box>
      )}
    </Stack>
  );
}