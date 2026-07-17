import { PrismaClient } from '@prisma/client';
import { notFound } from 'next/navigation';
import FormClient from './FormClient';

const prisma = new PrismaClient();

export default async function FormPage({ params }: { params: Promise<{ formId: string }> }) {
  const resolvedParams = await params;
  const form = await prisma.surveyForm.findUnique({
    where: { id: resolvedParams.formId },
    include: {
      Questions: {
        orderBy: { order: 'asc' }
      },
      event: {
        include: {
          stakeholderCategory: true
        }
      }
    }
  });

  if (!form) {
    notFound();
  }

  // Fetch all stakeholder categories for the client type dropdown
  const categories = await prisma.stakeholderCategory.findMany({
    orderBy: { name: 'asc' }
  });

  return (
    <div style={{ minHeight: '100vh', padding: '4vw', backgroundColor: '#f8fafc' }}>
      <main style={{ maxWidth: '800px', margin: '0 auto', background: '#fff', borderRadius: '16px', boxShadow: '0 10px 40px rgba(0,0,0,0.05)', padding: '3rem' }}>
        <FormClient
          form={form}
          formTitle={form.title}
          eventName={form.event.name}
          categories={categories.map(c => ({ id: c.id, name: c.name }))}
        />
      </main>
    </div>
  );
}
