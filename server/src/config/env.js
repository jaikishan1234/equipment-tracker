import 'dotenv/config';

const requiredVars = ['MONGODB_URI', 'JWT_SECRET', 'CLIENT_URL'];

for (const variable of requiredVars) {
  if (!process.env[variable]?.trim()) {
    throw new Error(`Missing required environment variable: ${variable}`);
  }
}

const port = process.env.PORT?.trim() ? Number(process.env.PORT) : 5000;

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535');
}

const env = {
  NODE_ENV: process.env.NODE_ENV?.trim() || 'development',
  PORT: port,
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  CLIENT_URL: process.env.CLIENT_URL,
};

export default env;
