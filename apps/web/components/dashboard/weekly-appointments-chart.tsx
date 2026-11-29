import { BarChart3 } from 'lucide-react';
import { Card } from '../ui/card';
import { SectionHeader } from '../ui/section-header';
import { dashboardTokens } from '@adcms/ui';
import { previewWeeklyAppointments } from '../../lib/dashboard-preview';

const WIDTH = 680;
const HEIGHT = 180;
const LEFT = 34;
const RIGHT = 12;
const TOP = 18;
const BOTTOM = 36;
const MAX = 40;
const plotWidth = WIDTH - LEFT - RIGHT;
const plotHeight = HEIGHT - TOP - BOTTOM;
const slot = plotWidth / previewWeeklyAppointments.length;
const barWidth = 40;

export function WeeklyAppointmentsChart() {
  const total = previewWeeklyAppointments.reduce((sum, item) => sum + item.value, 0);
  return (
    <Card className="p-4" aria-labelledby="weekly-appointments-title">
      <SectionHeader
        icon={<BarChart3 className="h-6 w-6" strokeWidth={1.8} />}
        title="Weekly Appointments"
        meta={<span className="text-xs sm:text-sm">This Week (Nov 23 – Nov 29)</span>}
      />
      <figure className="mt-3">
        <figcaption className="sr-only">
          Synthetic weekly appointment counts for Nov 23–29, 2026. Total {total}. Not operational
          data.
        </figcaption>
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="h-auto w-full"
          role="img"
          aria-label={`Weekly appointments bar chart. Monday 18, Tuesday 24, Wednesday 22, Thursday 35, Friday 28, Saturday 14, Sunday 6. Total ${total}. Synthetic preview.`}
        >
          {[0, 10, 20, 30, 40].map((tick) => {
            const y = TOP + plotHeight - (tick / MAX) * plotHeight;
            return (
              <g key={tick}>
                <line
                  x1={LEFT}
                  x2={WIDTH - RIGHT}
                  y1={y}
                  y2={y}
                  stroke={dashboardTokens.accent.chartGrid}
                  strokeWidth="1"
                />
                <text x={LEFT - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#64748B">
                  {tick}
                </text>
              </g>
            );
          })}
          {previewWeeklyAppointments.map((item, index) => {
            const height = (item.value / MAX) * plotHeight;
            const x = LEFT + index * slot + (slot - barWidth) / 2;
            const y = TOP + plotHeight - height;
            return (
              <g key={item.day}>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={height}
                  rx="5"
                  fill={dashboardTokens.accent.chart}
                />
                <text
                  x={x + barWidth / 2}
                  y={y - 7}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill={dashboardTokens.page.text}
                >
                  {item.value}
                </text>
                <text
                  x={x + barWidth / 2}
                  y={HEIGHT - 20}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="600"
                  fill={dashboardTokens.page.text}
                >
                  {item.day}
                </text>
                <text
                  x={x + barWidth / 2}
                  y={HEIGHT - 6}
                  textAnchor="middle"
                  fontSize="10.5"
                  fill="#64748B"
                >
                  ({item.date})
                </text>
              </g>
            );
          })}
        </svg>
      </figure>
    </Card>
  );
}
