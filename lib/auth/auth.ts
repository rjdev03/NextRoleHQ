import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { initializeUserBoard } from "../init-user-board";
import clientPromise from "../mongodb-client";
import { MONGODB_DB_NAME } from "../db-name";

const client = await clientPromise;
const db = client.db(MONGODB_DB_NAME);

const isLocalE2ETest =
  process.env.E2E_TEST === "true" &&
  process.env.BETTER_AUTH_URL === "http://127.0.0.1:3100";

export const auth = betterAuth({
  database: mongodbAdapter(db),

  session: {
    cookieCache: {
      enabled: true,
      maxAge: 60 * 60,
    },
  },

  emailAndPassword: {
    enabled: true,
  },

  ...(isLocalE2ETest && {
    rateLimit: {
      customRules: {
        "/sign-up/email": false,
      },
    },
  }),

  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          if (user.id) {
            await initializeUserBoard(user.id);
          }
        },
      },
    },
  },
});

export async function getSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

export async function signOut() {
  const result = await auth.api.signOut({
    headers: await headers(),
  });

  if (result.success) {
    redirect("/sign-in");
  }
}
