import app from './app';
import { connectDatabase } from './config/database';
import { env } from './config/env';

const port = env.port;

const startServer = async (): Promise<void> => {
  await connectDatabase();

  app.listen(port, () => {
    console.log(`${env.appName} running on http://localhost:${port}`);
  });
};

void startServer().catch((error: unknown) => {
  console.error('Unable to start server:', error);
  process.exit(1);
});
