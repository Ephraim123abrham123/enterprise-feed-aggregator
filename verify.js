const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const jobsCount = await prisma.job.count();
  const completedJobs = await prisma.job.count({ where: { status: 'COMPLETED' } });
  const failedJobs = await prisma.job.count({ where: { status: 'FAILED' } });
  const pendingJobs = await prisma.job.count({ where: { status: 'PENDING' } });
  const dataCount = await prisma.normalizedData.count();

  console.log("=== Ingestion Pipeline Verification Report ===");
  console.log(`Total Ingestion Jobs Created : ${jobsCount}`);
  console.log(`Completed Jobs               : ${completedJobs}`);
  console.log(`Failed Jobs                  : ${failedJobs}`);
  console.log(`Pending / Processing Jobs    : ${pendingJobs}`);
  console.log(`Total Normalized Feed Items  : ${dataCount}`);
  console.log("==============================================");
}

main().finally(() => prisma.$disconnect());
