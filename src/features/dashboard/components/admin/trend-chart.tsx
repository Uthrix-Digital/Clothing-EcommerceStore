'use client';

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCurrency, formatNumber } from '@/lib/utils';
import type { TrendPoint } from '@/features/dashboard/types';

const AXIS = { stroke: '#7F7F7F', fontSize: 12, tickLine: false } as const;
const SERIES = '#000000';

// One measure per chart (never two y-axes): revenue as an area, orders as
// bars. Hover shows the exact value for the bucket.
const TrendChart = ({
  data,
  metric,
}: {
  data: TrendPoint[];
  metric: 'revenue' | 'orders';
}) => {
  const format = (value: number) =>
    metric === 'revenue'
      ? formatCurrency(value, { cents: false })
      : formatNumber(value);
  const tooltip = (
    <Tooltip
      cursor={{ fill: 'rgba(0,0,0,0.06)', stroke: '#D4D4D4' }}
      formatter={(value: number) => [
        format(value),
        metric === 'revenue' ? 'Revenue' : 'Orders',
      ]}
      contentStyle={{ borderRadius: 8, fontSize: 12 }}
    />
  );
  const common = {
    data,
    margin: { top: 8, right: 8, left: 0, bottom: 0 },
  };
  const axes = [
    <CartesianGrid key='grid' vertical={false} stroke='#EEEEEE' />,
    <XAxis
      key='x'
      dataKey='label'
      {...AXIS}
      axisLine={false}
      minTickGap={16}
    />,
    <YAxis
      key='y'
      {...AXIS}
      axisLine={false}
      width={metric === 'revenue' ? 80 : 32}
      allowDecimals={false}
      tickFormatter={format}
    />,
  ];

  return (
    <ResponsiveContainer width='100%' height={220}>
      {metric === 'revenue' ? (
        <AreaChart {...common}>
          {axes}
          {tooltip}
          <Area
            type='monotone'
            dataKey='revenue'
            stroke={SERIES}
            strokeWidth={2}
            fill={SERIES}
            fillOpacity={0.12}
            activeDot={{ r: 4 }}
          />
        </AreaChart>
      ) : (
        <BarChart {...common}>
          {axes}
          {tooltip}
          <Bar
            dataKey='orders'
            fill={SERIES}
            radius={[4, 4, 0, 0]}
            maxBarSize={32}
          />
        </BarChart>
      )}
    </ResponsiveContainer>
  );
};

export default TrendChart;
