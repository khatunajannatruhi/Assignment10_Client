import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB_NAME || 'ecosort';

let db = null;
if (
  uri &&
  !uri.includes('<db_username>') &&
  !uri.includes('<db_password>') &&
  !uri.includes('<password>')
) {
  try {
    if (!globalThis._ecosortMongoClient) {
      globalThis._ecosortMongoClient = new MongoClient(uri, {
        serverSelectionTimeoutMS: 15000,
        connectTimeoutMS: 15000,
        maxPoolSize: 5,
      });
    }
    db = globalThis._ecosortMongoClient.db(dbName);
  } catch (err) {
    console.error('MongoDB Better Auth init error:', err);
  }
}

const socialProviders = {};
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  socialProviders.google = {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  };
}

const appUrl =
  process.env.BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : null) ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null) ||
  'http://localhost:3000';

export const auth = betterAuth({
  ...(db ? { database: mongodbAdapter(db) } : {}),
  secret: process.env.BETTER_AUTH_SECRET || process.env.JWT_SECRET || 'ecosort_dev_secret',
  baseURL: appUrl,
  rateLimit: {
    enabled: true,
    window: 60,
    max: 60,
  },
  trustedOrigins: [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'https://*.vercel.app',
    process.env.BETTER_AUTH_URL,
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : null,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
  ].filter(Boolean),
  user: {
    modelName: 'users',
    additionalFields: {
      phone: { type: 'string', required: false, defaultValue: '', input: true },
      role: { type: 'string', required: false, defaultValue: 'customer', input: false },
      isActive: { type: 'boolean', required: false, defaultValue: true, input: false },
      address: { type: 'string', required: false, defaultValue: '', input: true },
      city: { type: 'string', required: false, defaultValue: '', input: true },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // STRICT SECURITY: Public registration must ONLY create Customer accounts.
          return {
            data: {
              ...user,
              role: 'customer',
              isActive: true,
            },
          };
        },
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    minPasswordLength: 6,
  },
  socialProviders,
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ['google'],
      requireLocalEmailVerified: false,
    },
  },
});

export function getAuthDb() {
  return db;
}
