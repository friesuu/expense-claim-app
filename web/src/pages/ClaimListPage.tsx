import { useQuery } from '@apollo/client/react';
import {
  Alert,
  Box,
  Button,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router';
import { SearchBox } from '../components/SearchBox';
import { STATUS_LABELS, StatusChip } from '../components/StatusChip';
import { formatDateTime, formatMoney } from '../format';
import { graphql } from '../gql';
import type { ClaimListQuery, ClaimStatus } from '../gql/graphql';

// One page of the claims this user may see (the server applies rule 1),
// with the title search and status filter done by the server (rule 37).
const claimListQuery = graphql(`
  query ClaimList($page: Int!, $search: String, $status: ClaimStatus) {
    claims(page: $page, search: $search, status: $status) {
      totalCount
      items {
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
  }
`);

// The type of one row, taken straight from the query's generated type
type ClaimRow = ClaimListQuery['claims']['items'][number];

// Rule 37: must match CLAIMS_PAGE_SIZE on the server
const PAGE_SIZE = 20;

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
  },
  {
    field: 'createdAt',
    headerName: 'Created',
    width: 140,
    valueFormatter: (value: string) => formatDateTime(value),
  },
];

type ListSettings = { status?: ClaimStatus; search: string; page: number };

export function ClaimListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Status, search and page live in the address (?status=APPROVED&search=penang&page=2),
  // so refresh, Back and "Back to claims" keep them.
  // The address counts pages from 1, the grid from 0.
  const status = STATUSES.find((s) => s === searchParams.get('status'));
  const search = searchParams.get('search') ?? '';
  const page = Math.max(0, (Number(searchParams.get('page')) || 1) - 1);

  function showList(settings: ListSettings) {
    const params = new URLSearchParams();
    if (settings.status) params.set('status', settings.status);
    if (settings.search) params.set('search', settings.search);
    if (settings.page > 0) params.set('page', String(settings.page + 1));
    setSearchParams(params);
  }

  const { data, previousData, loading, error } = useQuery(claimListQuery, {
    variables: { page, search: search || null, status },
    fetchPolicy: 'cache-and-network',
  });

  // While the next page loads, keep showing the last one so the grid doesn't jump
  const claims = (data ?? previousData)?.claims;

  return (
    <Stack spacing={2}>
      <Stack direction="row" spacing={2} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
        <Typography variant="h5" component="h1" sx={{ flexGrow: 1 }}>
          Claims
        </Typography>

        <SearchBox
          key={search} // starts again from the address when it changes, e.g. after Back
          initialSearch={search}
          onSearch={(text) => showList({ status, search: text, page: 0 })}
        />

        <ToggleButtonGroup
          exclusive
          size="small"
          aria-label="Filter by status"
          value={status ?? ''}
          onChange={(_e, value: ClaimStatus | '' | null) => {
            // A new status starts again from the first page
            if (value !== null) showList({ status: value || undefined, search, page: 0 });
          }}
        >
          <ToggleButton value="">All</ToggleButton>
          {STATUSES.map((s) => (
            <ToggleButton key={s} value={s}>{STATUS_LABELS[s]}</ToggleButton>
          ))}
        </ToggleButtonGroup>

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
        <Alert severity="info">{error.message}</Alert>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <DataGrid
            rows={claims?.items ?? []}
            columns={columns}
            getRowId={(row) => row.claimId}
            loading={loading}
            // Rule 37: the server sends one page; the grid just shows it
            paginationMode="server"
            rowCount={claims?.totalCount ?? -1} // -1 = not known yet, so the grid doesn't reset the page
            paginationModel={{ page, pageSize: PAGE_SIZE }}
            onPaginationModelChange={(model) => showList({ status, search, page: model.page })}
            pageSizeOptions={[PAGE_SIZE]}
            // Sorting or filtering in the grid would only cover the 20 rows it has, so they're off.
            // The server already sorts newest first.
            disableColumnSorting
            disableColumnFilter
            localeText={{ noRowsLabel: search || status ? 'No claims match.' : 'No claims yet.' }}
            onRowClick={(params) =>
              navigate(`/claims/${params.row.claimId}`, {
                state: { claimsSearch: searchParams.toString() },
              })
            }
            disableRowSelectionOnClick
            sx={{ '& .MuiDataGrid-row': { cursor: 'pointer' } }}
          />
        </Box>
      )}
    </Stack>
  );
}