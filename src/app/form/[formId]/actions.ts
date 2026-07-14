'use server';

import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';

export async function submitSurvey(formId: string, stakeholderCategoryId: string, formData: FormData) {
  const form = await prisma.surveyForm.findUnique({
    where: { id: formId },
    include: { Questions: { select: { id: true } } },
  });
  const now = new Date();
  if (!form || form.status !== 'ACTIVE' || (form.scheduledStart && form.scheduledStart > now) || (form.scheduledEnd && form.scheduledEnd < now)) {
    throw new Error('This survey is not currently accepting responses.');
  }

  const category = await prisma.stakeholderCategory.findUnique({ where: { id: stakeholderCategoryId }, select: { id: true } });
  if (!category) {
    throw new Error('Select a valid stakeholder category.');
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
  await prisma.response.create({
    data: {
      formId,
      stakeholderCategoryId,
      organization: data.organization?.toString() || data.serviceAvailed?.toString() || null,
      name: data.name?.toString() || null,
      email: data.email?.toString() || null,
      contactNumber: data.contactNumber?.toString() || null,
      Answers: { create: answers },
    },
  });

  redirect(`/form/${formId}/success`);
}
