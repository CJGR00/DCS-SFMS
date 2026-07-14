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
  const filename = `sfms-${reportType}-report.${format}`;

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

  const rows = await getReportRows();
  if (reportType === 'stakeholder') {
    return rows.map(({ stakeholderCategory, submittedAt, event, form, question, answer }) => ({
      stakeholderCategory,
      submittedAt,
      event,
      form,
      question,
      answer,
    }));
  }
  if (reportType === 'event') {
    return rows.map(({ event, department, form, formVersion, submittedAt, questionType, question, answer }) => ({
      event,
      department,
      form,
      formVersion,
      submittedAt,
      questionType,
      question,
      answer,
    }));
  }

  return rows;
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
  await import('jspdf-autotable');

  const doc = new jsPDF({ orientation: 'landscape' });
  const columns = Object.keys(rows[0] ?? { notice: 'No records available' });
  const body = rows.length > 0 ? rows.map((row) => columns.map((column) => String(row[column] ?? ''))) : [['No records available']];

  doc.setFontSize(14);
  doc.text(`SFMS ${title}`, 14, 14);
  (doc as unknown as { autoTable: (options: unknown) => void }).autoTable({
    head: [columns],
    body,
    startY: 22,
    styles: { fontSize: 7, cellPadding: 1.5 },
    headStyles: { fillColor: [0, 85, 255] },
  });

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
