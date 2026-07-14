import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/security';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Create demo users
  const users = [
    { name: 'System Administrator', email: 'admin@sfms.local', password: 'password123', role: 'ADMIN' },
    { name: 'Department Head', email: 'depthead@sfms.local', password: 'password123', role: 'DEPT_HEAD' },
    { name: 'Quality Assurance Officer', email: 'qa@sfms.local', password: 'password123', role: 'QA_OFFICER' },
  ];

  for (const user of users) {
    const existingUser = await prisma.user.findUnique({ where: { email: user.email } });
    if (!existingUser) {
      await prisma.user.create({
        data: {
          name: user.name,
          email: user.email,
          password: hashPassword(user.password),
          role: user.role,
        }
      });
      console.log(`Created ${user.role} user: ${user.email} / ${user.password}`);
    } else if (!existingUser.password.startsWith('scrypt$')) {
      await prisma.user.update({
        where: { id: existingUser.id },
        data: { password: hashPassword(existingUser.password) },
      });
    }
  }

  // 2. Create Stakeholder Categories
  const categories = [
    'Citizen',
    'Business',
    'Government',
    'Students',
    'Alumni',
    'Parents/Guardians',
    'Industry Partners',
    'Internship Supervisors',
    'Employers',
    'Faculty Members',
    'Accrediting Bodies'
  ];

  let citizenCategoryId = '';

  for (const name of categories) {
    let existing = await prisma.stakeholderCategory.findUnique({
      where: { name }
    });
    if (!existing) {
      existing = await prisma.stakeholderCategory.create({ data: { name } });
      console.log(`Created Stakeholder Category: ${name}`);
    }
    if (name === 'Citizen') citizenCategoryId = existing.id;
  }

  // 3. Create Default Event and Form based on the uploaded images
  const eventName = 'General Client Satisfaction 2026';
  
  // Find or create event
  let event = await prisma.event.findFirst({ where: { name: eventName } });
  if (!event) {
    event = await prisma.event.create({
      data: {
        name: eventName,
        department: 'Registrar / Admin Office',
        stakeholderCategoryId: citizenCategoryId,
        createdBy: 'admin@sfms.local'
      }
    });
    console.log(`Created Event: ${eventName}`);
  }

  // Check if form exists
  const existingForm = await prisma.surveyForm.findFirst({ where: { title: 'CvSU Client Satisfaction Measurement Questionnaire V2' } });
  
  if (!existingForm) {
    const form = await prisma.surveyForm.create({
      data: {
        eventId: event.id,
        title: 'CvSU Client Satisfaction Measurement Questionnaire V2',
        status: 'ACTIVE',
        version: 2
      }
    });

    console.log(`Created Form: ${form.title}`);

    // Add Questions
    const questions = [
      // Client Info (often handled globally, but we'll add Service Availed as a text question)
      { text: 'Service Availed', type: 'TEXT', order: 1 },
      
      // CC Questions
      { 
        text: 'CC1: Which of the following best describes your awareness of a CC?', 
        type: 'MULTIPLE_CHOICE', 
        order: 2,
        options: JSON.stringify([
          '1. I know what a CC is and I saw this office\'s CC.',
          '2. I know what a CC is but I did NOT see this office\'s CC.',
          '3. I learned of the CC only when I saw this office\'s CC.',
          '4. I do not know what a CC is and I did not see one in this office.'
        ])
      },
      { 
        text: 'CC2: If aware of CC (answered 1-3 in CC1), would you say that the CC of this office was...?', 
        type: 'MULTIPLE_CHOICE', 
        order: 3,
        options: JSON.stringify([
          '1. Easy to see',
          '2. Somewhat easy to see',
          '3. Difficult to see',
          '4. Not visible at all',
          '5. N/A'
        ])
      },
      { 
        text: 'CC3: If aware of CC (answered codes 1-3 in CC1), how much did the CC help you in your transaction?', 
        type: 'MULTIPLE_CHOICE', 
        order: 4,
        options: JSON.stringify([
          '1. Helped very much',
          '2. Somewhat helped',
          '3. Did not help',
          '4. N/A'
        ])
      },

      // SQD Questions
      { text: 'SQD0. I am satisfied with the service that I availed.', type: 'LIKERT', order: 5, options: JSON.stringify(['Strongly Agree', 'Agree', 'Neither Agree nor Disagree', 'Disagree', 'Strongly Disagree', 'N/A']) },
      { text: 'SQD1. I spent a reasonable amount of time for my transaction.', type: 'LIKERT', order: 6, options: JSON.stringify(['Strongly Agree', 'Agree', 'Neither Agree nor Disagree', 'Disagree', 'Strongly Disagree', 'N/A']) },
      { text: 'SQD2. The office followed the transaction\'s requirements and steps based on the information provided.', type: 'LIKERT', order: 7, options: JSON.stringify(['Strongly Agree', 'Agree', 'Neither Agree nor Disagree', 'Disagree', 'Strongly Disagree', 'N/A']) },
      { text: 'SQD3. The steps (including payment) I needed to do for my transaction were easy and simple.', type: 'LIKERT', order: 8, options: JSON.stringify(['Strongly Agree', 'Agree', 'Neither Agree nor Disagree', 'Disagree', 'Strongly Disagree', 'N/A']) },
      { text: 'SQD4. I easily found information about my transaction from the office or its website.', type: 'LIKERT', order: 9, options: JSON.stringify(['Strongly Agree', 'Agree', 'Neither Agree nor Disagree', 'Disagree', 'Strongly Disagree', 'N/A']) },
      { text: 'SQD5. I paid a reasonable amount of fees for my transaction.', type: 'LIKERT', order: 10, options: JSON.stringify(['Strongly Agree', 'Agree', 'Neither Agree nor Disagree', 'Disagree', 'Strongly Disagree', 'N/A']) },
      { text: 'SQD6. I feel the office was fair to everyone, or "walang palakasan", during my transaction.', type: 'LIKERT', order: 11, options: JSON.stringify(['Strongly Agree', 'Agree', 'Neither Agree nor Disagree', 'Disagree', 'Strongly Disagree', 'N/A']) },
      { text: 'SQD7. I was treated courteously by the staff, and (if asked for help) the staff was helpful.', type: 'LIKERT', order: 12, options: JSON.stringify(['Strongly Agree', 'Agree', 'Neither Agree nor Disagree', 'Disagree', 'Strongly Disagree', 'N/A']) },
      { text: 'SQD8. I got what I needed from the government office, or (if denied) denial of request was sufficiently explained to me.', type: 'LIKERT', order: 13, options: JSON.stringify(['Strongly Agree', 'Agree', 'Neither Agree nor Disagree', 'Disagree', 'Strongly Disagree', 'N/A']) },

      // Suggestions
      { text: 'Suggestions on how we can further improve our services (optional):', type: 'TEXT', order: 14 }
    ];

    for (const q of questions) {
      await prisma.formQuestion.create({
        data: {
          formId: form.id,
          questionText: q.text,
          questionType: q.type,
          order: q.order,
          optionsJson: q.options || null
        }
      });
    }
    console.log('Added Questions to the Form');
  }

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
