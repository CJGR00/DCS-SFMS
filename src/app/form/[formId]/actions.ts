'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';

export type FormState = {
  success: boolean;
  error: string;
  submissionCount: number;
  controlNo?: string;
};

export async function submitSurvey(prevState: FormState, formData: FormData): Promise<FormState> {
  const formId = formData.get('_formId') as string;
  let stakeholderCategoryId = formData.get('_stakeholderCategoryId') as string;

  // Fallback to native clientType radio button if React state/hidden input failed to synchronize
  if (!stakeholderCategoryId) {
    stakeholderCategoryId = formData.get('clientType') as string;
  }

  if (!formId || !stakeholderCategoryId) {
    return { success: false, error: 'Please select a Client Type.', submissionCount: prevState.submissionCount };
  }

  const form = await prisma.surveyForm.findUnique({
    where: { id: formId },
    include: { Questions: { select: { id: true } } },
  });
  const now = new Date();
  if (!form || form.status !== 'ACTIVE' || (form.scheduledStart && form.scheduledStart > now) || (form.scheduledEnd && form.scheduledEnd < now)) {
    return { success: false, error: 'This survey is not currently accepting responses.', submissionCount: prevState.submissionCount };
  }

  const category = await prisma.stakeholderCategory.findUnique({ where: { id: stakeholderCategoryId }, select: { id: true } });
  if (!category) {
    return { success: false, error: 'Select a valid stakeholder category.', submissionCount: prevState.submissionCount };
  }

  const allowedQuestionIds = new Set(form.Questions.map((question) => question.id));
  const answers = [...formData.keys()]
    .filter((key, index, keys) => key.startsWith('question_') && keys.indexOf(key) === index)
    .map((key) => ({
      questionId: key.replace('question_', ''),
      answerValue: formData.getAll(key).map(String).join(' | '),
    }))
    .filter((answer) => allowedQuestionIds.has(answer.questionId) && answer.answerValue);

  const data = Object.fromEntries(formData.entries());

  // Generate unique control number server-side (Req #2)
  const dateStr = now.getFullYear().toString() +
    String(now.getMonth() + 1).padStart(2, '0') +
    String(now.getDate()).padStart(2, '0');
  const randomSuffix = Math.random().toString(36).substring(2, 8).toUpperCase();
  const generatedControlNo = `SFMS-${dateStr}-${randomSuffix}`;

  // Format date of visit automatically in PHT/locale format (Req #3)
  const autoDateOfVisit = now.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  try {
    await prisma.response.create({
      data: {
        formId,
        stakeholderCategoryId,
        controlNo: generatedControlNo,
        agency: data.agency?.toString() || data.organization?.toString() || null,
        organization: data.agency?.toString() || data.organization?.toString() || null,
        serviceAvailed: data.serviceAvailed?.toString() || null,
        name: data.name?.toString() || null,
        email: data.email?.toString() || null,
        contactNumber: data.contactNumber?.toString() || null,
        purposeOfVisit: data.purposeOfVisit?.toString() || null,
        attendingStaff: data.attendingStaff?.toString() || null,
        dateOfVisit: autoDateOfVisit,
        sex: data.sex?.toString() || null,
        age: data.age?.toString() || null,
        transactionDate: autoDateOfVisit,
        submittedAt: now,
        Answers: { create: answers },
      },
    });
  } catch (error) {
    return { success: false, error: 'Database error occurred: ' + (error instanceof Error ? error.message : String(error)), submissionCount: prevState.submissionCount };
  }

  revalidatePath('/admin/dashboard');
  revalidatePath('/admin/reports');

  return { success: true, error: '', submissionCount: prevState.submissionCount + 1, controlNo: generatedControlNo };
}
