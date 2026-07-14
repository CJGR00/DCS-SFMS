const reportTypes = [
  { id: 'summary', label: 'Summary report', description: 'Overall totals, satisfaction rate, response trend, and stakeholder mix.' },
  { id: 'stakeholder', label: 'Stakeholder report', description: 'Response details grouped for stakeholder category review.' },
  { id: 'event', label: 'Event report', description: 'Event, department, form, and answer-level exports.' },
  { id: 'accreditation', label: 'Accreditation report', description: 'Complete evidence-ready response export for accreditation packets.' },
];

const formats = ['pdf', 'xlsx', 'csv'];

export default function ReportsPage() {
  return (
    <div style={{ maxWidth: '1080px', margin: '0 auto', display: 'grid', gap: '1.5rem' }}>
      <header>
        <p style={{ color: '#0055ff', fontWeight: 700, margin: 0 }}>REPORTING</p>
        <h1 style={{ fontSize: '2rem', color: '#0f172a', margin: '0.35rem 0' }}>Export feedback reports</h1>
        <p style={{ color: '#64748b', margin: 0 }}>Download PDF, Excel, or CSV reports for operational review and accreditation evidence.</p>
      </header>

      <section style={{ display: 'grid', gap: '1rem' }}>
        {reportTypes.map((report) => (
          <article key={report.id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '1.25rem', display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <div>
              <h2 style={{ color: '#0f172a', fontSize: '1.1rem', margin: '0 0 0.35rem' }}>{report.label}</h2>
              <p style={{ color: '#64748b', margin: 0, fontSize: '0.9rem' }}>{report.description}</p>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {formats.map((format) => (
                <a key={format} href={`/api/reports/${report.id}?format=${format}`} style={buttonStyle}>
                  {format.toUpperCase()}
                </a>
              ))}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

const buttonStyle: React.CSSProperties = {
  border: '1px solid #0055ff',
  borderRadius: '7px',
  padding: '0.6rem 0.85rem',
  background: '#fff',
  color: '#0055ff',
  textDecoration: 'none',
  fontWeight: 700,
  fontSize: '0.85rem',
};
