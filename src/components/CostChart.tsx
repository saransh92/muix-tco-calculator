import { LineChart } from '@mui/x-charts';
import type { ChartDataPoint } from '../engine/calculate';
import { formatMoney } from '../utils/format';

interface CostChartProps {
  chartData: ChartDataPoint[];
}

export function CostChart({ chartData }: CostChartProps) {
  return (
    <LineChart
      dataset={chartData as unknown as Record<string, unknown>[]}
      xAxis={[
        {
          dataKey: 'year',
          scaleType: 'point',
          valueFormatter: (v: number) => (v === 0 ? 'Start' : `Yr ${v}`),
        },
      ]}
      yAxis={[
        {
          valueFormatter: (v: number) => formatMoney(v),
          width: 74,
        },
      ]}
      series={[
        {
          dataKey: 'buildTypical',
          label: 'Build (in-house)',
          area: true,
          color: '#c62828',
          showMark: true,
        },
        {
          dataKey: 'buy',
          label: 'Buy — MUI X',
          area: true,
          color: '#1565c0',
          showMark: true,
        },
      ]}
      height={300}
      grid={{ horizontal: true }}
      margin={{ top: 10, right: 20, bottom: 40, left: 10 }}
    />
  );
}
