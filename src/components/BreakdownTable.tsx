import { Box, Chip, Tooltip } from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import type { LineItem } from '../engine/calculate';
import { formatMoney, formatCostRange } from '../utils/format';

interface BreakdownTableProps {
  lineItems: LineItem[];
}

export function BreakdownTable({ lineItems }: BreakdownTableProps) {
  const columns: GridColDef[] = [
    {
      field: 'category',
      headerName: 'Type',
      width: 68,
      renderCell: params => {
        const isBuild = (params.row as LineItem).category === 'build';
        return (
          <Chip
            label={isBuild ? 'Build' : 'Buy'}
            size="small"
            color={isBuild ? 'error' : 'primary'}
            variant={isBuild ? 'filled' : 'outlined'}
          />
        );
      },
    },
    {
      field: 'label',
      headerName: 'Item',
      flex: 1,
      minWidth: 180,
    },
    {
      field: 'group',
      headerName: 'Group',
      width: 160,
    },
    {
      field: 'effortWeeksTypical',
      headerName: 'Effort (wks)',
      width: 108,
      type: 'number',
      renderCell: params => {
        const row = params.row as LineItem;
        if (row.effortWeeksTypical == null) return <span>—</span>;
        return (
          <Tooltip
            title={`Low: ${row.effortWeeksLow?.toFixed(1)} wks  ·  High: ${row.effortWeeksHigh?.toFixed(1)} wks`}
            arrow
          >
            <span>{row.effortWeeksTypical.toFixed(1)}</span>
          </Tooltip>
        );
      },
    },
    {
      field: 'costTypical',
      headerName: 'Cost',
      width: 192,
      renderCell: params => {
        const row = params.row as LineItem;
        if (row.category === 'buy') {
          return <strong>{formatMoney(row.cost ?? 0)}</strong>;
        }
        if (row.costLow != null && row.costHigh != null) {
          return (
            <Tooltip title={`Typical: ${formatMoney(row.costTypical ?? 0)}`} arrow>
              <span>{formatCostRange(row.costLow, row.costHigh)}</span>
            </Tooltip>
          );
        }
        return <span>—</span>;
      },
    },
  ];

  return (
    <Box sx={{ width: '100%' }}>
      <DataGrid
        rows={lineItems}
        columns={columns}
        autoHeight
        density="compact"
        disableColumnMenu
        disableRowSelectionOnClick
        hideFooter
        aria-label="Cost breakdown"
        sx={{
          '& .MuiDataGrid-columnHeader': { bgcolor: 'grey.50' },
          '& .MuiDataGrid-row:last-child .MuiDataGrid-cell': { borderBottom: 0 },
        }}
      />
    </Box>
  );
}
