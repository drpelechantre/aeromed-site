
import type { CollectionConfig } from "payload";

import {
  ResetPasswordEmail,
  RESET_PASSWORD_EXPIRATION,
  RESET_PASSWORD_SUBJECT,
} from "../lib/email/templates/ResetPasswordEmail";

export const Users: CollectionConfig = {
  slug: "users",

  auth: {
    forgotPassword: {
      expiration: RESET_PASSWORD_EXPIRATION,

      generateEmailSubject: () =>
        RESET_PASSWORD_SUBJECT,

      generateEmailHTML: (args) => {
        if (!args?.token) {
          throw new Error(
            "Jeton de réinitialisation manquant."
          );
        }

        return ResetPasswordEmail({
          fullName: args.user?.fullName,
          token: args.token,
        });
      },
    },
  },

  admin: {
    useAsTitle: "fullName",
    defaultColumns: [
      "fullName",
      "email",
      "role",
    ],
  },

  access: {
    admin: ({ req: { user } }) =>
      user?.role === "admin",

    create: ({ req: { user } }) =>
      user?.role === "admin",

    read: ({ req: { user } }) => {
      if (!user) return false;
      if (user.role === "admin") return true;

      return {
        id: {
          equals: user.id,
        },
      };
    },

    update: ({ req: { user } }) => {
      if (!user) return false;
      if (user.role === "admin") return true;

      return {
        id: {
          equals: user.id,
        },
      };
    },

    delete: ({ req: { user } }) =>
      user?.role === "admin",
  },

  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (
          data?.firstName &&
          data?.lastName
        ) {
          data.fullName =
            `${data.firstName.trim()} ${data.lastName.trim()}`;
        }

        return data;
      },
    ],
  },

  fields: [

    // =========================
    // IDENTITÉ
    // =========================

    {
      name: "firstName",
      label: "Prénom",
      type: "text",
    },

    {
      name: "lastName",
      label: "Nom",
      type: "text",
    },

    {
      name: "fullName",
      label: "Nom complet",
      type: "text",
      admin: {
        readOnly: true,
        description:
          "Généré automatiquement à partir du prénom et du nom.",
      },
    },

    // =========================
    // RÔLES
    // =========================

    {
      name: "role",
      label: "Rôle",
      type: "select",
      required: true,
      defaultValue: "professional",

      access: {
        create: ({ req: { user } }) =>
          user?.role === "admin",

        update: ({ req: { user } }) =>
          user?.role === "admin",
      },

      options: [
        {
          label: "Administrateur",
          value: "admin",
        },
        {
          label: "Gestionnaire",
          value: "manager",
        },
        {
          label: "Lecteur",
          value: "reader",
        },
        {
          label: "Professionnel",
          value: "professional",
        },
      ],
    },
  ],
};
