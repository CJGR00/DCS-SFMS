import { prisma } from '@/lib/prisma';

export type DashboardData = Awaited<ReturnType<typeof getDashboardData>>;
export type ReportRow = Awaited<ReturnType<typeof getReportRows>>[number];

const positiveLikert = new Set(['strongly agree', 'agree']);
const negativeLikert = new Set(['strongly disagree', 'disagree']);

function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function getScore(answerValue: string) {
  const normalized = answerValue.trim().toLowerCase();
  const numeric = Number(normalized);

  if (Number.isFinite(numeric)) {
    return { positive: numeric >= 4, negative: numeric <= 2, scored: true };
  }
  if (positiveLikert.has(normalized)) return { positive: true, negative: false, scored: true };
  if (negativeLikert.has(normalized)) return { positive: false, negative: true, scored: true };
  if (normalized === 'yes') return { positive: true, negative: false, scored: true };
  if (normalized === 'no') return { positive: false, negative: true, scored: true };

  return { positive: false, negative: false, scored: false };
}

export async function getDashboardData() {
  const [forms, responses, qrCodes, categories, events] = await Promise.all([
    prisma.surveyForm.findMany({
      include: {
        event: true,
        _count: { select: { Questions: true, Responses: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.response.findMany({
      include: {
        stakeholderCategory: true,
        form: { include: { event: true } },
        Answers: { include: { question: true } },
      },
      orderBy: { submittedAt: 'asc' },
    }),
    prisma.qRCode.findMany({ include: { event: true }, orderBy: { scanCount: 'desc' } }),
    prisma.stakeholderCategory.findMany({ orderBy: { name: 'asc' } }),
    prisma.event.findMany({ orderBy: { createdAt: 'desc' } }),
  ]);

  let scoredAnswers = 0;
  let positiveAnswers = 0;
  let negativeAnswers = 0;
  const responseTrend = new Map<string, number>();
  const categoryCounts = new Map<string, number>();
  const formCounts = new Map<string, number>();
  const eventCounts = new Map<string, number>();

  for (const response of responses) {
    const dateKey = formatDate(response.submittedAt);
    responseTrend.set(dateKey, (responseTrend.get(dateKey) ?? 0) + 1);
    categoryCounts.set(response.stakeholderCategory.name, (categoryCounts.get(response.stakeholderCategory.name) ?? 0) + 1);
    formCounts.set(response.form.title, (formCounts.get(response.form.title) ?? 0) + 1);
    eventCounts.set(response.form.event.name, (eventCounts.get(response.form.event.name) ?? 0) + 1);

    for (const answer of response.Answers) {
      const values = answer.answerValue.split('|').map((value) => value.trim()).filter(Boolean);
      for (const value of values) {
        const score = getScore(value);
        if (!score.scored) continue;
        scoredAnswers += 1;
        if (score.positive) positiveAnswers += 1;
        if (score.negative) negativeAnswers += 1;
      }
    }
  }

  const satisfactionRate = scoredAnswers === 0 ? 0 : Math.round((positiveAnswers / scoredAnswers) * 100);
  const negativeRate = scoredAnswers === 0 ? 0 : Math.round((negativeAnswers / scoredAnswers) * 100);

  return {
    totals: {
      forms: forms.length,
      activeForms: forms.filter((form) => form.status === 'ACTIVE').length,
      events: events.length,
      categories: categories.length,
      responses: responses.length,
      qrCodes: qrCodes.length,
      scans: qrCodes.reduce((sum, qrCode) => sum + qrCode.scanCount, 0),
      satisfactionRate,
      negativeRate,
    },
    responseTrend: [...responseTrend.entries()].map(([date, count]) => ({ date, count })),
    categoryBreakdown: [...categoryCounts.entries()].map(([name, count]) => ({ name, count })),
    formBreakdown: [...formCounts.entries()].map(([name, count]) => ({ name, count })),
    eventBreakdown: [...eventCounts.entries()].map(([name, count]) => ({ name, count })),
    topQrCodes: qrCodes.slice(0, 5).map((qrCode) => ({
      id: qrCode.id,
      eventName: qrCode.event.name,
      scanCount: qrCode.scanCount,
      expiresAt: qrCode.expiresAt?.toISOString() ?? null,
    })),
    recentResponses: responses.slice(-8).reverse().map((response) => ({
      id: response.id,
      formTitle: response.form.title,
      eventName: response.form.event.name,
      categoryName: response.stakeholderCategory.name,
      submittedAt: response.submittedAt.toISOString(),
    })),
  };
}

export async function getReportRows() {
  const responses = await prisma.response.findMany({
    include: {
      stakeholderCategory: true,
      form: { include: { event: true } },
      Answers: { include: { question: true }, orderBy: { question: { order: 'asc' } } },
    },
    orderBy: { submittedAt: 'desc' },
  });

  return responses.flatMap((response) =>
    response.Answers.map((answer) => ({
      controlNo: response.controlNo ?? '',
      submittedAt: response.submittedAt.toISOString(),
      transactionDate: response.transactionDate ?? '',
      stakeholderCategory: response.stakeholderCategory.name,
      name: response.name ?? '',
      email: response.email ?? '',
      contactNumber: response.contactNumber ?? '',
      sex: response.sex ?? '',
      age: response.age ?? '',
      serviceAvailed: response.serviceAvailed ?? '',
      event: response.form.event.name,
      department: 'Department of Computer Studies (DCS)',
      form: response.form.title,
      formVersion: response.form.version,
      question: answer.question.questionText,
      questionType: answer.question.questionType,
      answer: answer.answerValue,
    })),
  );
}
