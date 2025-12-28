import app from './app';

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

// Basic Env Validation
if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
  console.error('❌ DATABASE_URL is required in production');
  process.exit(1);
}

const start = async () => {
  try {
    await app.listen({ port: PORT, host: '0.0.0.0' });
    console.log(`Server listening on http://localhost:${PORT}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
