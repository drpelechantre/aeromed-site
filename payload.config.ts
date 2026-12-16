
import { buildConfig } from "payload";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import { resendAdapter } from "@payloadcms/email-resend";

import { SiteSettings } from "./globals/SiteSettings";

import { Pages } from "./collections/Pages";
import { Media } from "./collections/Media";
import { Professionals } from "./collections/Professionals";
import { Specialties } from "./collections/Specialties";
import { Articles } from "./collections/Articles";
import { ArticleCategories } from "./collections/ArticleCategories";
import { Announcements } from "./collections/Announcements";
import { Contributions } from "./collections/Contributions";
import { ContributionMedia } from "./collections/ContributionMedia";
import { Users } from "./collections/Users";

import sharp from "sharp";

// Vérification des services configurés

console.log(
  "BLOB public actif :",
  Boolean(process.env.BLOB_READ_WRITE_TOKEN)
);

console.log(
  "BLOB privé actif :",
  Boolean(
    process.env.CONTRIBUTION_BLOB_READ_WRITE_TOKEN
  )
);

console.log(
  "Resend actif :",
  Boolean(process.env.RESEND_API_KEY)
);

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET || "",
  serverURL: process.env.SITE_URL,
  sharp,

  editor: lexicalEditor(),

  // Configuration des e-mails

  email: process.env.RESEND_API_KEY
    ? resendAdapter({
        apiKey: process.env.RESEND_API_KEY,

        defaultFromAddress:
          process.env.EMAIL_FROM_ADDRESS ||
          "notifications@msp-aeromed.fr",

        defaultFromName:
          process.env.EMAIL_FROM_NAME ||
          "Maison de Santé Aéromed",
      })
    : undefined,

  // Administration

  admin: {
    user: "users",
  },

  // Collections

  collections: [
    Users,
    Pages,
    Media,
    Professionals,
    Specialties,
    Articles,
    ArticleCategories,
    Announcements,
    Contributions,
    ContributionMedia,
  ],

  // Paramètres globaux

  globals: [
    SiteSettings,
  ],

  // Base de données PostgreSQL

  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI,
    },
  }),

  // Stockage des médias publics

  plugins: [
    vercelBlobStorage({
      enabled: Boolean(
        process.env.BLOB_READ_WRITE_TOKEN
      ),

      collections: {
        media: {
          prefix: "media",
        },
      },

      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
  ],
});
