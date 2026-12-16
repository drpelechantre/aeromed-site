
import type { CollectionConfig } from "payload";

const protectedFieldAccess = {
  create: () => false,
  update: () => false,
};

export const ContributionMedia: CollectionConfig = {
  slug: "contribution-media",

  labels: {
    singular: "Photographie professionnelle",
    plural: "Photographies professionnelles",
  },

  admin: {
    group: "Contributions",

    useAsTitle: "filename",

    defaultColumns: [
      "filename",
      "uploadedBy",
      "status",
      "createdAt",
    ],

    description:
      "Photographies privées transmises par les professionnels avant validation et publication.",
  },

  access: {
    create: () => false,

    read: ({ req: { user } }) =>
      Boolean(
        user &&
          ["admin", "manager", "reader"].includes(
            user.role || ""
          )
      ),

    update: ({ req: { user } }) =>
      Boolean(
        user &&
          ["admin", "manager"].includes(
            user.role || ""
          )
      ),

    delete: () => false,
  },

  fields: [
    {
      name: "filename",
      type: "text",
      label: "Nom du fichier",
      required: true,

      access: protectedFieldAccess,

      admin: {
        readOnly: true,
      },
    },

    {
      name: "blobPathname",
      type: "text",
      label: "Chemin de stockage privé",
      required: true,
      unique: true,

      access: protectedFieldAccess,

      admin: {
        readOnly: true,
      },
    },

    {
      name: "mimeType",
      type: "text",
      label: "Format du fichier",
      required: true,

      access: protectedFieldAccess,

      admin: {
        readOnly: true,
      },
    },

    {
      name: "filesize",
      type: "number",
      label: "Taille du fichier (octets)",
      required: true,

      access: protectedFieldAccess,

      admin: {
        readOnly: true,
      },
    },

    {
      name: "width",
      type: "number",
      label: "Largeur (pixels)",

      access: protectedFieldAccess,

      admin: {
        readOnly: true,
      },
    },

    {
      name: "height",
      type: "number",
      label: "Hauteur (pixels)",

      access: protectedFieldAccess,

      admin: {
        readOnly: true,
      },
    },

    {
      name: "uploadedBy",
      type: "relationship",
      relationTo: "users",
      label: "Transmis par",
      required: true,

      access: protectedFieldAccess,

      admin: {
        readOnly: true,
      },
    },

    {
      name: "status",
      type: "select",
      label: "Statut de la photographie",
      required: true,
      defaultValue: "pending",

      access: protectedFieldAccess,

      options: [
        {
          label: "En attente de validation",
          value: "pending",
        },
        {
          label: "Validée",
          value: "approved",
        },
        {
          label: "Refusée",
          value: "rejected",
        },
        {
          label: "Publiée",
          value: "published",
        },
        {
          label: "Archivée",
          value: "archived",
        },
      ],

      admin: {
        position: "sidebar",
        readOnly: true,

        description:
          "Statut réservé au processus sécurisé de validation et de publication.",
      },
    },

    {
      name: "publishedMedia",
      type: "relationship",
      relationTo: "media",
      label: "Média public associé",

      access: protectedFieldAccess,

      admin: {
        readOnly: true,

        description:
          "Référence vers la photographie publique après publication.",
      },
    },

    {
      name: "internalNotes",
      type: "textarea",
      label: "Notes internes",

      access: {
        read: ({ req: { user } }) =>
          Boolean(
            user &&
              ["admin", "manager"].includes(
                user.role || ""
              )
          ),
      },
    },
  ],

  timestamps: true,
};
