import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const cache = globalThis as typeof globalThis & { uthonAuthMongo?: MongoClient };
const client = (cache.uthonAuthMongo ??= new MongoClient(process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017", { maxPoolSize: 5, maxIdleTimeMS: 30_000 }));
const db = client.db(process.env.DB_NAME ?? "uthon");
const siteUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";

export function connectAuthDb() {
  return client.connect();
}

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  session: {
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    autoSignIn: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      prompt: "select_account",
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: siteUrl,
        audience: siteUrl,
        expirationTime: "15m",
        definePayload: ({ user }) => ({ name: user.name, email: user.email, image: user.image ?? null }),
      },
    }),
    nextCookies(),
  ],
});
