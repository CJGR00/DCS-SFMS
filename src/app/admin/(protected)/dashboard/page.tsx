import DashboardCharts from './DashboardCharts';
import { getDashboardData } from '@/lib/analytics';
import PageGuideNote from '@/components/PageGuideNote';

export default async function DashboardPage() {
  const data = await getDashboardData();

  // Top Summary Cards matching Req #20
  const summaryCards = [
    { label: 'Total Respondents', value: data.totals.totalRespondents, color: '#0055FF', sub: 'Cumulative database count' },
    { label: 'Current Academic Year', value: data.totals.currentAcademicYear, color: '#059669', sub: 'Form configuration' },
    { label: 'Current Semester', value: data.totals.currentSemester, color: '#7C3AED', sub: 'Active evaluation term' },
    { label: 'Most Common Stakeholder', value: data.totals.mostCommonStakeholder, color: '#D97706', sub: 'Highest respondent group' },
    { label: 'Most Common Purpose', value: data.totals.mostCommonPurpose, color: '#0891B2', sub: 'Top transaction reason' },
  ];

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'grid', gap: '1.75rem', fontFamily: 'Inter, sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <p style={{ color: '#0055FF', fontWeight: 800, margin: 0, letterSpacing: '0.05em', fontSize: '0.95rem' }}>SYSTEM TELEMETRY & ANALYTICS</p>
          <h1 style={{ fontSize: '2.4rem', color: '#0F172A', margin: '0.4rem 0', fontWeight: 800, fontFamily: 'Space Grotesk, sans-serif' }}>Feedback Dashboard</h1>
          <p style={{ color: '#475569', margin: 0, fontSize: '1.15rem' }}>Live telemetry metrics, semester volume breakdowns, and satisfaction signals computed strictly from database records.</p>
        </div>
      </header>

      {/* Interactive System Guide Tutorial Note */}
      <PageGuideNote
        pageTitle="the Dashboard"
        overview="The Dashboard automatically aggregates respondent metrics, computes semester trends, identifies high/low satisfaction concerns, and breaks down stakeholder demographics using real-time database calculations."
        steps={[
          { title: 'Top Summary Cards', description: 'Monitor Total Respondents, Current Academic Year, Current Semester, Most Common Stakeholder, and Most Common Purpose.' },
          { title: 'Respondents & Purpose per Semester', description: 'Review bar charts tracking survey volume and transaction visit reasons across academic terms.' },
          { title: 'Satisfaction Concerns Comparison', description: 'Identify top-performing service dimensions vs areas requiring department attention.' }
        ]}
      />

      {/* TOP SUMMARY CARDS (Req #20 Structure) */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        {summaryCards.map((card) => (
          <article key={card.label} style={{
            background: '#FFFFFF',
            border: '2px solid #E2E8F0',
            borderRadius: '14px',
            padding: '1.4rem',
            boxShadow: '0 4px 12px rgba(0,0,0,0.02)',
            borderTop: `4px solid ${card.color}`
          }}>
            <p style={{ color: '#64748B', margin: 0, fontSize: '1rem', fontWeight: 700 }}>{card.label}</p>
            <strong style={{
              color: '#0F172A',
              fontSize: card.value.toString().length > 15 ? '1.4rem' : '2.1rem',
              fontFamily: 'Space Grotesk, sans-serif',
              fontWeight: 800,
              marginTop: '0.4rem',
              display: 'block',
              lineHeight: 1.2
            }}>
              {card.value}
            </strong>
            <span style={{ fontSize: '0.85rem', color: '#94A3B8', marginTop: '0.35rem', display: 'block', fontWeight: 500 }}>
              {card.sub}
            </span>
          </article>
        ))}
      </section>

      {/* CHARTS SECTION (Req #20: Respondents per Semester, Purpose per Semester, Demographics, Satisfaction) */}
      <DashboardCharts data={data} />

      {/* RECENT SUBMISSIONS & TOP QR ACCESS */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        <article style={cardStyle}>
          <h2 style={headingStyle}>📱 Top Active QR Codes</h2>
          <div style={{ display: 'grid', gap: '1rem' }}>
            {data.topQrCodes.length === 0 ? <p style={mutedStyle}>No QR code scans recorded yet.</p> : data.topQrCodes.map((qrCode) => (
              <div key={qrCode.id} style={rowStyle}>
                <span style={{ fontWeight: 600, fontSize: '1.05rem' }}>{qrCode.eventName}</span>
                <strong style={{ color: '#0055FF', fontSize: '1.15rem' }}>{qrCode.scanCount} scans</strong>
              </div>
            ))}
          </div>
        </article>

        <article style={cardStyle}>
          <h2 style={headingStyle}>📋 Recent Response Activity</h2>
          <div style={{ display: 'grid', gap: '1rem' }}>
            {data.recentResponses.length === 0 ? <p style={mutedStyle}>No responses submitted yet.</p> : data.recentResponses.map((resp) => (
              <div key={resp.id} style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ color: '#0055FF', fontSize: '1rem', fontFamily: 'monospace' }}>{resp.controlNo}</strong>
                  <span style={{ fontSize: '0.85rem', color: '#64748B' }}>📅 {resp.dateOfVisit}</span>
                </div>
                <p style={{ color: '#0F172A', margin: '0.2rem 0 0', fontSize: '1.05rem', fontWeight: 600 }}>{resp.formTitle}</p>
                <p style={{ ...mutedStyle, margin: '0.2rem 0 0', fontSize: '0.95rem' }}>
                  {resp.categoryName} · {resp.eventName}
                </p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}

const cardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  border: '2px solid #E2E8F0',
  borderRadius: '14px',
  padding: '1.5rem',
  boxShadow: '0 4px 12px rgba(0,0,0,0.02)'
};

const headingStyle: React.CSSProperties = { color: '#0F172A', fontSize: '1.3rem', margin: '0 0 1.25rem', fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700 };
const mutedStyle: React.CSSProperties = { color: '#64748B', margin: 0, fontSize: '1.05rem' };
const rowStyle: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', gap: '1rem', color: '#1E293B', alignItems: 'center' };
