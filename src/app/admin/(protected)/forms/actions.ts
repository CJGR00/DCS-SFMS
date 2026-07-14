'use server';

import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export type QuestionDraft = {
  questionText: string;
  questionType: 'LIKERT' | 'MULTIPLE_CHOICE' | 'CHECKBOXES' | 'TEXT' | 'YES_NO' | 'RATING';
  options: string[];
};

export type FormDraft = {
  title: string;
  version: number;
  eventName: string;
  department: string;
  stakeholderCategoryId: string;
  status: 'DRAFT' | 'ACTIVE' | 'CLOSED';
  scheduledStart?: string;
  scheduledEnd?: string;
  questions: QuestionDraft[];
};

const optionQuestionTypes = new Set<QuestionDraft['questionType']>([
  'LIKERT',
  'MULTIPLE_CHOICE',
  'CHECKBOXES',
]);

function parseDate(value: string | undefined, field: string) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid ${field}.`);
  }
  return date;
}

export async function createForm(draft: FormDraft) {
  const session = await requireAuth();
  if (session.role !== 'ADMIN') {
    throw new Error('FORBIDDEN');
  }

  const title = draft.title.trim();
  const eventName = draft.eventName.trim();
  const department = draft.department.trim();
  const questions = draft.questions.filter((question) => question.questionText.trim());

  if (!title || !eventName || !department || !draft.stakeholderCategoryId) {
    throw new Error('Complete the form, event, department, and stakeholder category fields.');
  }
  if (!Number.isInteger(draft.version) || draft.version < 1) {
    throw new Error('The version must be a whole number of at least 1.');
  }
  if (questions.length === 0) {
    throw new Error('Add at least one question.');
  }

  const scheduledStart = parseDate(draft.scheduledStart, 'start date');
  const scheduledEnd = parseDate(draft.scheduledEnd, 'end date');
  if (scheduledStart && scheduledEnd && scheduledEnd < scheduledStart) {
    throw new Error('The end date must be after the start date.');
  }

  const category = await prisma.stakeholderCategory.findUnique({
    where: { id: draft.stakeholderCategoryId },
    select: { id: true },
  });
  if (!category) {
    throw new Error('Select a valid stakeholder category.');
  }

  const event = await prisma.event.create({
    data: {
      name: eventName,
      department,
      stakeholderCategoryId: category.id,
      createdBy: session.email,
    },
  });

  const form = await prisma.surveyForm.create({
    data: {
      eventId: event.id,
      title,
      version: draft.version,
      status: draft.status,
      scheduledStart,
      scheduledEnd,
      Questions: {
        create: questions.map((question, index) => {
          const options = question.options.map((option) => option.trim()).filter(Boolean);
          if (optionQuestionTypes.has(question.questionType) && options.length < 2) {
            throw new Error(`${question.questionType} questions need at least two options.`);
          }

          return {
            questionText: question.questionText.trim(),
            questionType: question.questionType,
            order: index + 1,
            optionsJson: options.length > 0 ? JSON.stringify(options) : null,
          };
        }),
      },
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: session.userId,
      action: 'CREATE_FORM',
      description: `Created form ${form.title} for event ${event.name}.`,
    },
  });

  revalidatePath('/admin/forms');
  revalidatePath('/scan');
  return form.id;
}
