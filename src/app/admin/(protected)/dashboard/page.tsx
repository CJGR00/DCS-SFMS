import DashboardCharts from './DashboardCharts';
import { getDashboardData } from '@/lib/analytics';

export default async function DashboardPage() {
  const data = await getDashboardData();

  const stats = [
    { label: 'Total responses', value: data.totals.responses },
    { label: 'Satisfaction rate', value: `${data.totals.satisfactionRate}%` },
    { label: 'QR scans', value: data.totals.scans },
    { label: 'Active forms', value: data.totals.activeForms },
  ];

  return (
    <div style={{ maxWidth: '1180px', margin: '0 auto', display: 'grid', gap: '1.5rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <p style={{ color: '#0055ff', fontWeight: 700, margin: 0 }}>ANALYTICS</p>
          <h1 style={{ fontSize: '2rem', color: '#0f172a', margin: '0.35rem 0' }}>Feedback dashboard</h1>
          <p style={{ color: '#64748b', margin: 0 }}>Live response volume, satisfaction signals, QR activity, and stakeholder distribution.</p>
        </div>
      </header>

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
        {stats.map((stat) => (
          <article key={stat.label} style={cardStyle}>
            <p style={{ color: '#64748b', margin: 0, fontSize: '0.85rem' }}>{stat.label}</p>
            <strong style={{ color: '#0f172a', fontSize: '2rem' }}>{stat.value}</strong>
          </article>
        ))}
      </section>

      <DashboardCharts data={data} />

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
        <article style={cardStyle}>
          <h2 style={headingStyle}>Top QR codes</h2>
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {data.topQrCodes.length === 0 ? <p style={mutedStyle}>No QR scans yet.</p> : data.topQrCodes.map((qrCode) => (
              <div key={qrCode.id} style={rowStyle}>
                <span>{qrCode.eventName}</span>
                <strong>{qrCode.scanCount}</strong>
              </div>
            ))}
          </div>
        </article>
        <article style={cardStyle}>
          <h2 style={headingStyle}>Recent responses</h2>
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {data.recentResponses.length === 0 ? <p style={mutedStyle}>No responses submitted yet.</p> : data.recentResponses.map((response) => (
              <div key={response.id} style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
                <strong style={{ color: '#0f172a' }}>{response.formTitle}</strong>
                <p style={{ ...mutedStyle, margin: '0.25rem 0 0' }}>{response.categoryName} · {new Date(response.submittedAt).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}

const cardStyle: React.CSSProperties = {
  background: '#fff',
  border: '1px solid #e2e8f0',
  borderRadius: '8px',
  padding: '1.25rem',
};

const headingStyle: React.CSSProperties = { color: '#0f172a', fontSize: '1rem', margin: '0 0 1rem' };
const mutedStyle: React.CSSProperties = { color: '#64748b', margin: 0, fontSize: '0.9rem' };
const rowStyle: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', gap: '1rem', color: '#334155' };
