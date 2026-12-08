import { prisma } from '../config/database';

const careers = [
  { slug: 'data-scientist', title: 'Data Scientist', description: 'Analyze complex data sets to help companies make strategic decisions and build predictive models.' },
  { slug: 'cloud-architect', title: 'Cloud Architect', description: 'Design, deploy, and manage scalable and secure cloud infrastructure for enterprise applications.' },
  { slug: 'backend-developer', title: 'Backend Developer', description: 'Build the core logic, databases, and APIs that power modern web and mobile applications.' },
  { slug: 'frontend-developer', title: 'Frontend Developer', description: 'Craft the interfaces students and users interact with directly — fast, accessible, and delightful.' },
  { slug: 'product-manager', title: 'Product Manager', description: 'Define what gets built next by balancing user needs, business goals, and engineering reality.' },
  { slug: 'cybersecurity-analyst', title: 'Cybersecurity Analyst', description: 'Protect systems and data by finding vulnerabilities before attackers do, and responding when they strike.' },
  { slug: 'sustainability-specialist', title: 'Sustainability Specialist', description: 'Guide organizations in implementing sustainable practices and reducing environmental impact through data-driven strategies.' },
  { slug: 'ai-ethics-consultant', title: 'AI Ethics Consultant', description: 'Ensure AI systems are developed and deployed fairly, transparently, and aligned with human values.' },
];

async function main() {
  for (const career of careers) {
    await prisma.career.upsert({
      where: { slug: career.slug },
      update: { title: career.title, description: career.description },
      create: career,
    });
    console.log('Seeded:', career.title);
  }
  console.log('All eight Aarambh careers are ready.');
}

main()
  .catch((error) => {
    console.error('Career seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
