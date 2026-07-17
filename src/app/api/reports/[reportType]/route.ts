import { NextRequest, NextResponse } from 'next/server';
import { getDashboardData, getReportRows } from '@/lib/analytics';
import { requireAuth } from '@/lib/auth';

const reportTitles: Record<string, string> = {
  summary: 'Summary Report',
  stakeholder: 'Stakeholder Report',
  event: 'Event Report',
  accreditation: 'Accreditation Report',
};

const allowedFormats = new Set(['pdf', 'xlsx', 'csv']);

export async function GET(request: NextRequest, context: RouteContext<'/api/reports/[reportType]'>) {
  const session = await requireAuth();
  if (!['ADMIN', 'QA_OFFICER', 'DEPT_HEAD'].includes(session.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { reportType } = await context.params;
  if (!reportTitles[reportType]) {
    return NextResponse.json({ error: 'Unknown report type' }, { status: 404 });
  }

  const format = request.nextUrl.searchParams.get('format') ?? 'csv';
  if (!allowedFormats.has(format)) {
    return NextResponse.json({ error: 'Unknown report format' }, { status: 400 });
  }

  const rows = await getRowsForReport(reportType);
  const filename = `dcs-sfms-${reportType}-report.${format}`;

  if (format === 'pdf') return createPdf(reportTitles[reportType], rows, filename);
  if (format === 'xlsx') return createWorkbook(rows, filename);
  return createCsv(rows, filename);
}

async function getRowsForReport(reportType: string) {
  if (reportType === 'summary') {
    const data = await getDashboardData();
    return [
      { metric: 'Total responses', value: data.totals.responses },
      { metric: 'Satisfaction rate', value: `${data.totals.satisfactionRate}%` },
      { metric: 'Negative rate', value: `${data.totals.negativeRate}%` },
      { metric: 'QR scans', value: data.totals.scans },
      { metric: 'Active forms', value: data.totals.activeForms },
      { metric: 'Events', value: data.totals.events },
      { metric: 'Stakeholder categories', value: data.totals.categories },
    ];
  }

  return getReportRows();
}

function createCsv(rows: Array<Record<string, unknown>>, filename: string) {
  const csv = toCsv(rows);
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}

async function createWorkbook(rows: Array<Record<string, unknown>>, filename: string) {
  const XLSX = await import('xlsx');
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Report');
  const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;

  return new NextResponse(Uint8Array.from(buffer), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}

async function createPdf(title: string, rows: Array<Record<string, unknown>>, filename: string) {
  const { jsPDF } = await import('jspdf');
  const { default: autoTable } = await import('jspdf-autotable');

  const doc = new jsPDF({ orientation: 'landscape' });

  if (title.toLowerCase().includes('summary') || rows.length === 0 || !('controlNo' in rows[0])) {
    // KPI summary report is a single simple table
    const columns = Object.keys(rows[0] ?? { notice: 'No records available' });
    const body = rows.length > 0 ? rows.map((row) => columns.map((column) => String(row[column] ?? ''))) : [['No records available']];

    doc.setFontSize(14);
    doc.text(`DCS Stakeholder Feedback Management System - ${title}`, 14, 14);

    autoTable(doc, {
      head: [columns],
      body,
      startY: 22,
      styles: { fontSize: 9, cellPadding: 2 },
      headStyles: { fillColor: [0, 85, 255] },
    });
  } else {
    // Detailed respondent report: group by respondent control number
    const groups: Record<string, any> = {};
    for (const row of rows) {
      const controlNo = String(row.controlNo || 'N/A');
      if (!groups[controlNo]) {
        groups[controlNo] = {
          controlNo,
          submittedAt: String(row.submittedAt || ''),
          transactionDate: String(row.transactionDate || ''),
          stakeholderCategory: String(row.stakeholderCategory || ''),
          name: String(row.name || ''),
          email: String(row.email || ''),
          contactNumber: String(row.contactNumber || ''),
          sex: String(row.sex || ''),
          age: String(row.age || ''),
          serviceAvailed: String(row.serviceAvailed || ''),
          event: String(row.event || ''),
          department: String(row.department || ''),
          form: String(row.form || ''),
          formVersion: String(row.formVersion || ''),
          answers: [],
        };
      }
      if (row.question) {
        groups[controlNo].answers.push({
          question: String(row.question),
          answer: String(row.answer || ''),
        });
      }
    }

    const groupList = Object.values(groups);
    groupList.forEach((group, index) => {
      doc.setFontSize(13);
      doc.text(`DCS Stakeholder Feedback Management System - ${title}`, 14, 14);

      // Respondent metadata table block
      autoTable(doc, {
        body: [
          [
            { content: 'Control No:', styles: { fontWeight: 'bold', fillColor: [240, 244, 255] } },
            group.controlNo,
            { content: 'Submitted At:', styles: { fontWeight: 'bold', fillColor: [240, 244, 255] } },
            group.submittedAt
          ],
          [
            { content: 'Stakeholder:', styles: { fontWeight: 'bold', fillColor: [240, 244, 255] } },
            group.stakeholderCategory,
            { content: 'Service Availed:', styles: { fontWeight: 'bold', fillColor: [240, 244, 255] } },
            group.serviceAvailed
          ],
          [
            { content: 'Name / Sex / Age:', styles: { fontWeight: 'bold', fillColor: [240, 244, 255] } },
            `${group.name || 'N/A'} (${group.sex || 'N/A'}, Age: ${group.age || 'N/A'})`,
            { content: 'Email / Contact:', styles: { fontWeight: 'bold', fillColor: [240, 244, 255] } },
            `${group.email || 'N/A'} / ${group.contactNumber || 'N/A'}`
          ],
          [
            { content: 'Event:', styles: { fontWeight: 'bold', fillColor: [240, 244, 255] } },
            group.event,
            { content: 'Department / Form:', styles: { fontWeight: 'bold', fillColor: [240, 244, 255] } },
            `${group.department} · ${group.form} (v${group.formVersion})`
          ]
        ],
        startY: 20,
        theme: 'grid',
        styles: { fontSize: 8.5, cellPadding: 2 },
        columnStyles: {
          0: { cellWidth: 40 },
          1: { cellWidth: 90 },
          2: { cellWidth: 40 },
          3: { cellWidth: 90 }
        }
      });

      // Survey responses table block
      autoTable(doc, {
        head: [['Question', 'Answer']],
        body: group.answers.map((a: any) => [a.question, a.answer]),
        startY: (doc as any).lastAutoTable.finalY + 6,
        theme: 'striped',
        styles: { fontSize: 8.5, cellPadding: 2.5 },
        headStyles: { fillColor: [0, 85, 255] },
        columnStyles: {
          0: { cellWidth: 140 },
          1: { cellWidth: 120 }
        }
      });

      if (index < groupList.length - 1) {
        doc.addPage();
      }
    });
  }

  const arrayBuffer = doc.output('arraybuffer');
  return new NextResponse(arrayBuffer, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}

function toCsv(rows: Array<Record<string, unknown>>) {
  const columns = Object.keys(rows[0] ?? { notice: 'No records available' });
  const lines = [columns.join(',')];
  for (const row of rows) {
    lines.push(columns.map((column) => escapeCsv(row[column])).join(','));
  }
  return lines.join('\n');
}

function escapeCsv(value: unknown) {
  const text = String(value ?? '');
  if (!/[",\n\r]/.test(text)) return text;
  return `"${text.replaceAll('"', '""')}"`;
}
