import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";
import { jwt } from "better-auth/plugins";

const client = new MongoClient(process.env.MONGODB_URI);

await client.connect();

const db = client.db();

export const auth = betterAuth({
  database: mongodbAdapter(db),

  baseURL: process.env.BETTER_AUTH_URL,

  secret: process.env.BETTER_AUTH_SECRET,

  trustedOrigins: ["http://localhost:3000",
    "https://blood-nest-client-nafisa-ali.vercel.app",
  ],

   advanced: {
    defaultCookieAttributes: {
      sameSite: "none",
      secure: true,
      httpOnly: true,
    },
  },

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },

  user: {
    additionalFields: {
      bloodGroup: {
        type: "string",
        required: true,
        input: true,
      },

      district: {
        type: "string",
        required: true,
        input: true,
      },

      upazila: {
        type: "string",
        required: true,
        input: true,
      },

      role: {
        type: ["donor", "volunteer", "admin"],
        defaultValue: "donor",
        input: false,
      },

      status: {
        type: ["active", "blocked"],
        defaultValue: "active",
        input: false,
      },
    },
  },
  plugins: [
    jwt(),
  ],
});