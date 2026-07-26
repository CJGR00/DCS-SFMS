import { NextRequest, NextResponse } from 'next/server';
import { getReportRows } from '@/lib/analytics';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const reportTitles: Record<string, string> = {
  summary: 'Harmonized Client Satisfaction Measurement (CSM) Summary',
  stakeholder: 'Stakeholder Detailed Report',
};

const allowedFormats = new Set(['pdf', 'xlsx', 'csv']);

export async function GET(request: NextRequest, context: { params: Promise<{ reportType: string }> }) {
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

  const filename = `dcs-sfms-${reportType}-report.${format}`;

  if (reportType === 'summary') {
    const summaryData = await getCsmSummaryData();
    if (format === 'pdf') return createHarmonizedCsmPdf(summaryData, filename);
    if (format === 'xlsx') return createWorkbook(summaryData.exportRows, filename);
    return createCsv(summaryData.exportRows, filename);
  }

  const rows = await getReportRows();
  if (format === 'pdf') return createStakeholderPdf('Stakeholder Detailed Report', rows, filename);
  if (format === 'xlsx') return createWorkbook(rows, filename);
  return createCsv(rows, filename);
}

// Compute Harmonized CSM Summary statistics matching the official PDF format
async function getCsmSummaryData() {
  const responses = await prisma.response.findMany({
    include: {
      stakeholderCategory: true,
      Answers: { include: { question: true } },
    },
  });

  const totalRespondents = responses.length;

  // D1. Age & D2. Sex distributions
  let age19OrLower = 0;
  let age20To34 = 0;
  let age35To49 = 0;
  let age50To64 = 0;
  let age65OrHigher = 0;
  let ageUnspecified = 0;

  let maleCount = 0;
  let femaleCount = 0;
  let sexUnspecified = 0;

  // D4. Customer Type
  let citizenCount = 0;
  let businessCount = 0;
  let governmentCount = 0;
  let categoryUnspecified = 0;

  // CC1, CC2, CC3 Question Tallies
  const cc1Counts: Record<string, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
  let cc1Total = 0;

  const cc2Counts: Record<string, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let cc2Total = 0;

  const cc3Counts: Record<string, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
  let cc3Total = 0;

  // Internal Services breakdown by serviceAvailed
  const internalServicesMap: Record<string, number> = {};

  // SQD Breakdown (SQD0 to SQD8)
  const sqdStats: Record<string, { sa: number; a: number; nad: number; d: number; sd: number; na: number; total: number }> = {};
  for (let i = 0; i <= 8; i++) {
    sqdStats[`SQD${i}`] = { sa: 0, a: 0, nad: 0, d: 0, sd: 0, na: 0, total: 0 };
  }

  for (const resp of responses) {
    // Demographics: Age
    const ageNum = resp.age ? parseInt(resp.age, 10) : NaN;
    if (isNaN(ageNum)) {
      ageUnspecified++;
    } else if (ageNum <= 19) {
      age19OrLower++;
    } else if (ageNum <= 34) {
      age20To34++;
    } else if (ageNum <= 49) {
      age35To49++;
    } else if (ageNum <= 64) {
      age50To64++;
    } else {
      age65OrHigher++;
    }

    // Demographics: Sex
    const sexVal = (resp.sex || '').toLowerCase();
    if (sexVal === 'male' || sexVal === 'lalaki') {
      maleCount++;
    } else if (sexVal === 'female' || sexVal === 'babae') {
      femaleCount++;
    } else {
      sexUnspecified++;
    }

    // Demographics: Category
    const catName = (resp.stakeholderCategory?.name || '').toLowerCase();
    if (catName.includes('citizen') || catName.includes('student') || catName.includes('alumni') || catName.includes('parent')) {
      citizenCount++;
    } else if (catName.includes('business') || catName.includes('industry') || catName.includes('employer')) {
      businessCount++;
    } else if (catName.includes('government')) {
      governmentCount++;
    } else {
      categoryUnspecified++;
    }

    // Service Availed
    const service = (resp.serviceAvailed || 'Unspecified').trim();
    internalServicesMap[service] = (internalServicesMap[service] || 0) + 1;

    // Process Answers
    for (const ans of resp.Answers) {
      const qText = ans.question.questionText;
      const val = ans.answerValue.trim();

      // Check CC Questions
      if (qText.startsWith('CC1')) {
        cc1Total++;
        if (val.startsWith('1')) cc1Counts['1']++;
        else if (val.startsWith('2')) cc1Counts['2']++;
        else if (val.startsWith('3')) cc1Counts['3']++;
        else cc1Counts['4']++;
      } else if (qText.startsWith('CC2')) {
        cc2Total++;
        if (val.startsWith('1')) cc2Counts['1']++;
        else if (val.startsWith('2')) cc2Counts['2']++;
        else if (val.startsWith('3')) cc2Counts['3']++;
        else if (val.startsWith('4')) cc2Counts['4']++;
        else cc2Counts['5']++;
      } else if (qText.startsWith('CC3')) {
        cc3Total++;
        if (val.startsWith('1')) cc3Counts['1']++;
        else if (val.startsWith('2')) cc3Counts['2']++;
        else if (val.startsWith('3')) cc3Counts['3']++;
        else cc3Counts['4']++;
      }

      // Check SQD Questions (SQD0 to SQD8)
      for (let i = 0; i <= 8; i++) {
        if (qText.startsWith(`SQD${i}`)) {
          const sqd = sqdStats[`SQD${i}`];
          sqd.total++;
          const lowerVal = val.toLowerCase();
          if (lowerVal.includes('strongly agree')) sqd.sa++;
          else if (lowerVal.includes('agree')) sqd.a++;
          else if (lowerVal.includes('neither')) sqd.nad++;
          else if (lowerVal.includes('strongly disagree')) sqd.sd++;
          else if (lowerVal.includes('disagree')) sqd.d++;
          else sqd.na++;
        }
      }
    }
  }

  const pct = (val: number, total: number = totalRespondents) =>
    total > 0 ? (val / total * 100).toFixed(2) + '%' : '0%';

  const exportRows = [
    { Section: 'Demographics', Category: '19 or lower', Internal: age19OrLower, Percentage: pct(age19OrLower) },
    { Section: 'Demographics', Category: '20-34', Internal: age20To34, Percentage: pct(age20To34) },
    { Section: 'Demographics', Category: '35-49', Internal: age35To49, Percentage: pct(age35To49) },
    { Section: 'Demographics', Category: '50-64', Internal: age50To64, Percentage: pct(age50To64) },
    { Section: 'Demographics', Category: '65 or higher', Internal: age65OrHigher, Percentage: pct(age65OrHigher) },
    { Section: 'Demographics', Category: 'Age Unspecified', Internal: ageUnspecified, Percentage: pct(ageUnspecified) },
    { Section: 'Demographics', Category: 'Male', Internal: maleCount, Percentage: pct(maleCount) },
    { Section: 'Demographics', Category: 'Female', Internal: femaleCount, Percentage: pct(femaleCount) },
    { Section: 'Demographics', Category: 'Sex Unspecified', Internal: sexUnspecified, Percentage: pct(sexUnspecified) },
    { Section: 'Customer Type', Category: 'Citizen', Internal: citizenCount, Percentage: pct(citizenCount) },
    { Section: 'Customer Type', Category: 'Business', Internal: businessCount, Percentage: pct(businessCount) },
    { Section: 'Customer Type', Category: 'Government', Internal: governmentCount, Percentage: pct(governmentCount) },
  ];

  return {
    totalRespondents,
    age: { age19OrLower, age20To34, age35To49, age50To64, age65OrHigher, ageUnspecified },
    sex: { maleCount, femaleCount, sexUnspecified },
    customerType: { citizenCount, businessCount, governmentCount, categoryUnspecified },
    cc1: { counts: cc1Counts, total: cc1Total },
    cc2: { counts: cc2Counts, total: cc2Total },
    cc3: { counts: cc3Counts, total: cc3Total },
    internalServicesMap,
    sqdStats,
    exportRows,
  };
}

// PDF Generator formatted EXACTLY like "Summary-of-Results-of-the-Harmonized-CSM-draft.pdf"
async function createHarmonizedCsmPdf(data: Awaited<ReturnType<typeof getCsmSummaryData>>, filename: string) {
  const { jsPDF } = await import('jspdf');
  const { default: autoTable } = await import('jspdf-autotable');

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const total = data.totalRespondents || 1;

  const pct = (val: number, tot: number = total) =>
    tot > 0 ? (val / tot * 100).toFixed(2) + '%' : '0%';

  // --- PAGE 1 ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Republic of the Philippines', 105, 15, { align: 'center' });
  doc.setFontSize(13);
  doc.text('CAVITE STATE UNIVERSITY', 105, 21, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Imus Campus', 105, 26, { align: 'center' });
  doc.text('Imus City, Cavite', 105, 30, { align: 'center' });
  doc.text('(046)471-6607 | www.cvsu.edu.ph', 105, 34, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('OFFICE OF THE CAMPUS ADMINISTRATOR', 105, 42, { align: 'center' });
  doc.setLineWidth(0.5);
  doc.line(14, 45, 196, 45);

  doc.setFontSize(12);
  doc.text('SUMMARY OF RESULTS OF THE HARMONIZED', 105, 53, { align: 'center' });
  doc.text('CLIENT SATISFACTION MEASUREMENT (CSM)', 105, 59, { align: 'center' });

  doc.setFontSize(10);
  doc.text('Office/ Unit             :  Cavite State University - Imus Campus', 14, 69);
  doc.text('Period Covered      :  January to December 2026', 14, 75);

  doc.setFontSize(11);
  doc.text('I.      Demographic Profile', 14, 85);

  // Table 1: Age & Sex
  autoTable(doc, {
    startY: 90,
    head: [['D1. Age and D2. Sex', 'External', 'Internal', 'Overall (Percentage)']],
    body: [
      ['1. 19 or lower', '0', String(data.age.age19OrLower), `${data.age.age19OrLower} (${pct(data.age.age19OrLower)})`],
      ['2. 20-34', '0', String(data.age.age20To34), `${data.age.age20To34} (${pct(data.age.age20To34)})`],
      ['3. 35-49', '0', String(data.age.age35To49), `${data.age.age35To49} (${pct(data.age.age35To49)})`],
      ['4. 50-64', '0', String(data.age.age50To64), `${data.age.age50To64} (${pct(data.age.age50To64)})`],
      ['5. 65 or higher', '0', String(data.age.age65OrHigher), `${data.age.age65OrHigher} (${pct(data.age.age65OrHigher)})`],
      ['6. Did not specify', '0', String(data.age.ageUnspecified), `${data.age.ageUnspecified} (${pct(data.age.ageUnspecified)})`],
      ['', '', '', ''],
      ['1. Male', '0', String(data.sex.maleCount), `${data.sex.maleCount} (${pct(data.sex.maleCount)})`],
      ['2. Female', '0', String(data.sex.femaleCount), `${data.sex.femaleCount} (${pct(data.sex.femaleCount)})`],
      ['3. Did not specify', '0', String(data.sex.sexUnspecified), `${data.sex.sexUnspecified} (${pct(data.sex.sexUnspecified)})`],
    ],
    theme: 'grid',
    headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], fontStyle: 'bold', halign: 'center' },
    styles: { fontSize: 9, cellPadding: 2, textColor: [0, 0, 0] },
    columnStyles: { 0: { cellWidth: 70 }, 1: { halign: 'center' }, 2: { halign: 'center' }, 3: { halign: 'center' } },
  });

  // Table 2: Customer Type
  autoTable(doc, {
    startY: (doc as any).lastAutoTable.finalY + 8,
    head: [['Customer Type', 'External', 'Internal', 'Overall (Percentage)']],
    body: [
      ['D4. Citizen', '0', String(data.customerType.citizenCount), `${data.customerType.citizenCount} (${pct(data.customerType.citizenCount)})`],
      ['D4. Business', '0', String(data.customerType.businessCount), `${data.customerType.businessCount} (${pct(data.customerType.businessCount)})`],
      ['D4. Government', '0', String(data.customerType.governmentCount), `${data.customerType.governmentCount} (${pct(data.customerType.governmentCount)})`],
      ['D4. Did not specify', '0', String(data.customerType.categoryUnspecified), `${data.customerType.categoryUnspecified} (${pct(data.customerType.categoryUnspecified)})`],
    ],
    theme: 'grid',
    headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], fontStyle: 'bold', halign: 'center' },
    styles: { fontSize: 9, cellPadding: 2, textColor: [0, 0, 0] },
    columnStyles: { 0: { cellWidth: 70 }, 1: { halign: 'center' }, 2: { halign: 'center' }, 3: { halign: 'center' } },
  });

  // --- PAGE 2: Citizen's Charter ---
  doc.addPage();
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('II.     Citizen\'s Charter (CC)', 14, 15);

  const cc1T = data.cc1.total || 1;
  const cc2T = data.cc2.total || 1;
  const cc3T = data.cc3.total || 1;

  autoTable(doc, {
    startY: 20,
    head: [["Citizen's Charter Answers", 'Responses', 'Percentage']],
    body: [
      [{ content: 'CC1. Which of the following describes your awareness of the CC?', colSpan: 3, styles: { fontStyle: 'bold' } }],
      ['1. I know what a CC is and I saw this office\'s CC.', String(data.cc1.counts['1']), pct(data.cc1.counts['1'], cc1T)],
      ['2. I know what a CC is but I did NOT see this office\'s CC.', String(data.cc1.counts['2']), pct(data.cc1.counts['2'], cc1T)],
      ['3. I learned of the CC only when I saw this office\'s CC.', String(data.cc1.counts['3']), pct(data.cc1.counts['3'], cc1T)],
      ['4. I do not know what a CC is and I did not see one in this office.', String(data.cc1.counts['4']), pct(data.cc1.counts['4'], cc1T)],
      [{ content: 'TOTAL NUMBER OF RESPONDENTS', styles: { fontStyle: 'bold' } }, { content: String(data.cc1.total), styles: { fontStyle: 'bold', halign: 'center' } }, { content: '100%', styles: { fontStyle: 'bold', halign: 'center' } }],

      [{ content: 'CC2. If aware of CC, would you say that the CC of this office was...?', colSpan: 3, styles: { fontStyle: 'bold' } }],
      ['1. Easy to see', String(data.cc2.counts['1']), pct(data.cc2.counts['1'], cc2T)],
      ['2. Somewhat easy to see', String(data.cc2.counts['2']), pct(data.cc2.counts['2'], cc2T)],
      ['3. Difficult to see', String(data.cc2.counts['3']), pct(data.cc2.counts['3'], cc2T)],
      ['4. Not visible at all', String(data.cc2.counts['4']), pct(data.cc2.counts['4'], cc2T)],
      ['5. Not Applicable (N/A)', String(data.cc2.counts['5']), pct(data.cc2.counts['5'], cc2T)],
      [{ content: 'TOTAL NUMBER OF RESPONDENTS', styles: { fontStyle: 'bold' } }, { content: String(data.cc2.total), styles: { fontStyle: 'bold', halign: 'center' } }, { content: '100%', styles: { fontStyle: 'bold', halign: 'center' } }],

      [{ content: 'CC3. If aware of CC, how much did the CC help you in your transaction?', colSpan: 3, styles: { fontStyle: 'bold' } }],
      ['1. Helped very much', String(data.cc3.counts['1']), pct(data.cc3.counts['1'], cc3T)],
      ['2. Somewhat helped', String(data.cc3.counts['2']), pct(data.cc3.counts['2'], cc3T)],
      ['3. Did not help', String(data.cc3.counts['3']), pct(data.cc3.counts['3'], cc3T)],
      ['4. Not Applicable (N/A)', String(data.cc3.counts['4']), pct(data.cc3.counts['4'], cc3T)],
      [{ content: 'TOTAL NUMBER OF RESPONDENTS', styles: { fontStyle: 'bold' } }, { content: String(data.cc3.total), styles: { fontStyle: 'bold', halign: 'center' } }, { content: '100%', styles: { fontStyle: 'bold', halign: 'center' } }],
    ],
    theme: 'grid',
    headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], fontStyle: 'bold', halign: 'center' },
    styles: { fontSize: 8.5, cellPadding: 2, textColor: [0, 0, 0] },
    columnStyles: { 0: { cellWidth: 120 }, 1: { halign: 'center' }, 2: { halign: 'center' } },
  });

  // --- PAGE 3: Breakdown per Service ---
  doc.addPage();
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('III.   Breakdown of Responses and Transactions per Service', 14, 15);
  doc.text('a. External Services', 14, 22);

  autoTable(doc, {
    startY: 26,
    head: [['Office Procedure/ Process', 'Responses', 'Total Transactions']],
    body: [['Total No. of External Services', '0', '0']],
    theme: 'grid',
    headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], fontStyle: 'bold', halign: 'center' },
    styles: { fontSize: 9, cellPadding: 2.5, textColor: [0, 0, 0] },
  });

  doc.setFont('helvetica', 'bold');
  doc.text('b. Internal Services', 14, (doc as any).lastAutoTable.finalY + 8);

  const internalRows = Object.entries(data.internalServicesMap).map(([service, count]) => [
    service,
    String(count),
    String(count),
  ]);
  internalRows.push(['Total No. of Internal Services', String(data.totalRespondents), String(data.totalRespondents)]);

  autoTable(doc, {
    startY: (doc as any).lastAutoTable.finalY + 12,
    head: [['Office Procedure/ Process', 'Responses', 'Total Transactions']],
    body: internalRows,
    theme: 'grid',
    headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], fontStyle: 'bold', halign: 'center' },
    styles: { fontSize: 9, cellPadding: 2.5, textColor: [0, 0, 0] },
    columnStyles: { 0: { cellWidth: 110 }, 1: { halign: 'center' }, 2: { halign: 'center' } },
  });

  // --- PAGE 4: SQD Results ---
  doc.addPage();
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('IV.    Service Quality Dimensions (SQD) Results', 14, 15);
  doc.text('a. Internal Services', 14, 22);

  const sqdLabels: Record<string, string> = {
    SQD0: 'SQD0 Satisfaction',
    SQD1: 'SQD1 Responsiveness',
    SQD2: 'SQD2 Reliability',
    SQD3: 'SQD3 Access and Facilities',
    SQD4: 'SQD4 Communication',
    SQD5: 'SQD5 Costs',
    SQD6: 'SQD6 Integrity',
    SQD7: 'SQD7 Assurance',
    SQD8: 'SQD8 Outcome',
  };

  let totalSA = 0, totalA = 0, totalNAD = 0, totalD = 0, totalSD = 0, totalNA = 0, totalResp = 0;

  const sqdBody = [];
  for (let i = 0; i <= 8; i++) {
    const key = `SQD${i}`;
    const s = data.sqdStats[key];
    totalSA += s.sa;
    totalA += s.a;
    totalNAD += s.nad;
    totalD += s.d;
    totalSD += s.sd;
    totalNA += s.na;
    totalResp += s.total;

    const validResp = s.total - s.na;
    const score = validResp > 0 ? ((s.sa + s.a) / validResp).toFixed(2) : '.00';

    sqdBody.push([
      sqdLabels[key],
      String(s.sa),
      String(s.a),
      String(s.nad),
      String(s.d),
      String(s.sd),
      String(s.na),
      String(s.total),
      score,
    ]);
  }

  const overallValid = totalResp - totalNA;
  const overallScoreVal = overallValid > 0 ? ((totalSA + totalA) / overallValid).toFixed(2) : '.00';

  sqdBody.push([
    { content: 'Overall', styles: { fontStyle: 'bold' as const } },
    String(totalSA),
    String(totalA),
    String(totalNAD),
    String(totalD),
    String(totalSD),
    String(totalNA),
    String(totalResp),
    overallScoreVal,
  ]);

  autoTable(doc, {
    startY: 26,
    head: [['Service Quality Dimensions', 'Strongly Agree', 'Agree', 'Neither Agree nor Disagree', 'Disagree', 'Strongly Disagree', 'N/A', 'Total Responses', 'Overall Score']],
    body: sqdBody,
    theme: 'grid',
    headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], fontStyle: 'bold', halign: 'center' },
    styles: { fontSize: 8, cellPadding: 2, textColor: [0, 0, 0], halign: 'center' },
    columnStyles: { 0: { cellWidth: 50, halign: 'left' } },
  });

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('To compute the Overall Score for the 8SQDs the following formula can be used:', 14, (doc as any).lastAutoTable.finalY + 8);

  doc.setFont('helvetica', 'bold');
  doc.text('Overall Score  =  (Number of \'Strongly Agree\' + Number of \'Agree\') / (Total Respondents - N/A)', 14, (doc as any).lastAutoTable.finalY + 14);

  // --- PAGE 5: Signatures ---
  doc.addPage();
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('V.     Overall Rating for External and Internal Services Quality Dimension (SQD) Results', 14, 15);

  doc.text('Prepared by:', 14, 45);
  doc.text('NAME', 14, 60);
  doc.setFont('helvetica', 'normal');
  doc.text('Designation', 14, 65);

  doc.setFont('helvetica', 'bold');
  doc.text('Noted by:', 14, 80);
  doc.text('AGNES C. FRANCISCO, PhD', 14, 95);
  doc.setFont('helvetica', 'normal');
  doc.text('Campus Administrator', 14, 100);

  const arrayBuffer = doc.output('arraybuffer');
  return new NextResponse(arrayBuffer, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}

// Standard Detailed Stakeholder PDF Report
async function createStakeholderPdf(title: string, rows: Array<Record<string, unknown>>, filename: string) {
  const { jsPDF } = await import('jspdf');
  const { default: autoTable } = await import('jspdf-autotable');

  const doc = new jsPDF({ orientation: 'landscape' });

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

  const arrayBuffer = doc.output('arraybuffer');
  return new NextResponse(arrayBuffer, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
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
