'use client';

import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  Filler,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import type { DashboardData } from '@/lib/analytics';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend, Filler);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: '#334155', boxWidth: 12 } },
  },
  scales: {
    x: { ticks: { color: '#64748b' }, grid: { color: '#eef2f7' } },
    y: { beginAtZero: true, ticks: { color: '#64748b', precision: 0 }, grid: { color: '#eef2f7' } },
  },
};

export default function DashboardCharts({ data }: { data: DashboardData }) {
  const trend = {
    labels: data.responseTrend.map((item) => item.date),
    datasets: [
      {
        label: 'Responses',
        data: data.responseTrend.map((item) => item.count),
        borderColor: '#0055ff',
        backgroundColor: 'rgba(0, 85, 255, 0.12)',
        tension: 0.35,
        fill: true,
      },
    ],
  };

  const categories = {
    labels: data.categoryBreakdown.map((item) => item.name),
    datasets: [
      {
        label: 'Responses',
        data: data.categoryBreakdown.map((item) => item.count),
        backgroundColor: ['#0055ff', '#00a86b', '#f59e0b', '#dc2626', '#7c3aed', '#0891b2'],
      },
    ],
  };

  const forms = {
    labels: data.formBreakdown.map((item) => item.name),
    datasets: [
      {
        label: 'Responses',
        data: data.formBreakdown.map((item) => item.count),
        backgroundColor: '#00a86b',
      },
    ],
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.3fr) minmax(280px, 0.7fr)', gap: '1rem' }}>
      <section style={panelStyle}>
        <h2 style={headingStyle}>Response trend</h2>
        <div style={{ height: '320px' }}>
          <Line data={trend} options={chartOptions} />
        </div>
      </section>
      <section style={panelStyle}>
        <h2 style={headingStyle}>Stakeholder mix</h2>
        <div style={{ height: '320px' }}>
          <Doughnut data={categories} options={{ responsive: true, maintainAspectRatio: false, plugins: chartOptions.plugins }} />
        </div>
      </section>
      <section style={{ ...panelStyle, gridColumn: '1 / -1' }}>
        <h2 style={headingStyle}>Responses by form</h2>
        <div style={{ height: '320px' }}>
          <Bar data={forms} options={chartOptions} />
        </div>
      </section>
    </div>
  );
}

const panelStyle: React.CSSProperties = {
  background: '#fff',
  border: '1px solid #e2e8f0',
  borderRadius: '8px',
  padding: '1.25rem',
  minWidth: 0,
};

const headingStyle: React.CSSProperties = {
  color: '#0f172a',
  fontSize: '1rem',
  margin: '0 0 1rem',
};
