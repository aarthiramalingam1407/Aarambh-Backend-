import { disconnectDatabase, prisma } from '../config/database';

const checkDatabaseConnection = async (): Promise<void> => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    console.log('Database connection successful.');
  } catch (error) {
    console.error('Database connection failed.');
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
};

void checkDatabaseConnection();
