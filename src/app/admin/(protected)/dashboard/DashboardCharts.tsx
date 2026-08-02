'use client';

import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import type { DashboardData } from '@/lib/analytics';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: '#334155', boxWidth: 12, font: { size: 12, weight: 'bold' as const } } },
  },
  scales: {
    x: { ticks: { color: '#475569', font: { size: 11, weight: 'bold' as const } }, grid: { color: '#EEF2F7' } },
    y: { beginAtZero: true, ticks: { color: '#475569', precision: 0, font: { size: 11 } }, grid: { color: '#EEF2F7' } },
  },
};

export default function DashboardCharts({ data }: { data: DashboardData }) {

  // 1. Number of Respondents per Semester (Req #11 - Bar Graph)
  const semesterChartData = {
    labels: data.respondentsPerSemester.map((s) => s.semester),
    datasets: [
      {
        label: 'Number of Respondents',
        data: data.respondentsPerSemester.map((s) => s.count),
        backgroundColor: ['#0055FF', '#00A86B', '#F59E0B'],
        borderRadius: 8,
      },
    ],
  };

  // 2. Purpose of Visit per Semester (Req #12 - Grouped Bar Graph)
  const allPurposes = Array.from(
    new Set(data.purposePerSemester.flatMap((s) => s.purposes.map((p) => p.purpose)))
  );
  const purposeColors = ['#0055FF', '#00A86B', '#F59E0B', '#7C3AED', '#DC2626', '#0891B2'];

  const purposePerSemesterChartData = {
    labels: data.purposePerSemester.map((s) => s.semester),
    datasets: allPurposes.map((purpose, index) => ({
      label: purpose,
      data: data.purposePerSemester.map((s) => {
        const found = s.purposes.find((p) => p.purpose === purpose);
        return found ? found.count : 0;
      }),
      backgroundColor: purposeColors[index % purposeColors.length],
      borderRadius: 6,
    })),
  };

  // 3. Most and Least Satisfied Concerns (Req #13 - Bar Graph comparison)
  const questionLabels = [
    ...data.questionSatisfaction.mostSatisfied.map((q) => `★ ${q.question.slice(0, 25)}...`),
    ...data.questionSatisfaction.leastSatisfied.map((q) => `⚠️ ${q.question.slice(0, 25)}...`),
  ];
  const questionScores = [
    ...data.questionSatisfaction.mostSatisfied.map((q) => q.average),
    ...data.questionSatisfaction.leastSatisfied.map((q) => q.average),
  ];
  const questionBarColors = [
    ...data.questionSatisfaction.mostSatisfied.map(() => '#10B981'),
    ...data.questionSatisfaction.leastSatisfied.map(() => '#EF4444'),
  ];

  const satisfactionConcernsChartData = {
    labels: questionLabels.length === 0 ? ['No Ratings Yet'] : questionLabels,
    datasets: [
      {
        label: 'Average Score (out of 5)',
        data: questionScores.length === 0 ? [0] : questionScores,
        backgroundColor: questionBarColors.length === 0 ? ['#CBD5E1'] : questionBarColors,
        borderRadius: 8,
      },
    ],
  };

  // 4. Demographics / Stakeholder Distribution (Req #14 - Doughnut / Bar)
  const stakeholderChartData = {
    labels: data.stakeholderBreakdown.map((item) => item.name),
    datasets: [
      {
        label: 'Respondents',
        data: data.stakeholderBreakdown.map((item) => item.count),
        backgroundColor: ['#0055FF', '#00A86B', '#F59E0B', '#DC2626', '#7C3AED', '#0891B2', '#EC4899', '#6366F1'],
      },
    ],
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '1.5rem' }}>

      {/* 1. Respondents per Semester Bar Graph (Req #11) */}
      <section style={panelStyle}>
        <h2 style={headingStyle}>📊 Number of Respondents per Semester</h2>
        <p style={{ color: '#64748B', fontSize: '0.95rem', margin: '-0.5rem 0 1rem' }}>
          Actual respondent volume across academic semesters from live database records.
        </p>
        <div style={{ height: '300px' }}>
          <Bar data={semesterChartData} options={chartOptions} />
        </div>
      </section>

      {/* 2. Purpose of Visit per Semester (Req #12) */}
      <section style={panelStyle}>
        <h2 style={headingStyle}>📋 Purpose of Visit per Semester</h2>
        <p style={{ color: '#64748B', fontSize: '0.95rem', margin: '-0.5rem 0 1rem' }}>
          Distribution of visit reasons grouped by academic semester.
        </p>
        <div style={{ height: '300px' }}>
          <Bar data={purposePerSemesterChartData} options={chartOptions} />
        </div>
      </section>

      {/* 3. Most and Least Satisfied Concerns (Req #13) */}
      <section style={{ ...panelStyle, gridColumn: '1 / -1' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ ...headingStyle, margin: 0 }}>⭐ Most and Least Satisfied Concerns</h2>
            <p style={{ color: '#64748B', fontSize: '0.95rem', margin: '0.2rem 0 0' }}>
              Comparison of highest-rated (Green ★) vs lowest-rated (Red ⚠️) survey questions.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.9rem', fontWeight: 700 }}>
            <span style={{ color: '#10B981' }}>■ High Satisfaction (4.0+)</span>
            <span style={{ color: '#EF4444' }}>■ Low Satisfaction / Concern</span>
          </div>
        </div>
        <div style={{ height: '320px' }}>
          <Bar
            data={satisfactionConcernsChartData}
            options={{
              ...chartOptions,
              scales: {
                ...chartOptions.scales,
                y: { beginAtZero: true, max: 5, ticks: { stepSize: 1, color: '#475569' } },
              },
            }}
          />
        </div>
      </section>

      {/* 4. Demographics & Stakeholder Mix (Req #14) */}
      <section style={panelStyle}>
        <h2 style={headingStyle}>👥 Stakeholder Demographics Breakdown</h2>
        <p style={{ color: '#64748B', fontSize: '0.95rem', margin: '-0.5rem 0 1rem' }}>
          Real-time proportion of respondents by stakeholder group.
        </p>
        <div style={{ height: '300px' }}>
          <Doughnut
            data={stakeholderChartData}
            options={{ responsive: true, maintainAspectRatio: false, plugins: chartOptions.plugins }}
          />
        </div>
      </section>

    </div>
  );
}

const panelStyle: React.CSSProperties = {
  background: '#FFFFFF',
  border: '2px solid #E2E8F0',
  borderRadius: '14px',
  padding: '1.5rem',
  boxShadow: '0 4px 12px rgba(0,0,0,0.02)',
  minWidth: 0,
};

const headingStyle: React.CSSProperties = {
  color: '#0F172A',
  fontSize: '1.25rem',
  margin: '0 0 1rem',
  fontFamily: 'Space Grotesk, sans-serif',
  fontWeight: 700,
};
