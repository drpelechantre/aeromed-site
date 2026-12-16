
import type { CollectionConfig } from "payload";

function createSlug(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Seul l'administrateur peut consulter les réglages internes.
const adminOnly = ({ req: { user } }: any) =>
  user?.role === "admin";

// Contrôle individuel de la visibilité publique.
// Pour les anciennes fiches sans réglage enregistré,
// on conserve le comportement public défini par défaut.
function publicFieldAccess(
  field: string,
  defaultVisible: boolean
) {
  return ({ req: { user }, doc }: any) => {
    if (user?.role === "admin") {
      return true;
    }

    const settings = doc?.publicVisibility;

    const value = settings?.[field];

    return typeof value === "boolean"
      ? value
      : defaultVisible;
  };
}

export const Professionals: CollectionConfig = {
  slug: "professionals",

  labels: {
    singular: "Professionnel",
    plural: "Professionnels",
  },

  access: {
    read: ({ req: { user } }) => {
      if (user?.role === "admin") {
        return true;
      }

      return {
        visible: {
          equals: true,
        },
      };
    },

    create: ({ req: { user } }) =>
      user?.role === "admin",

    update: ({ req: { user } }) =>
      user?.role === "admin",

    delete: ({ req: { user } }) =>
      user?.role === "admin",
  },

  admin: {
    useAsTitle: "fullName",
    defaultColumns: [
      "fullName",
      "profession",
      "specialty",
      "visible",
      "order",
    ],
  },

  defaultSort: "order",

  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (
          data?.title &&
          data?.firstName &&
          data?.lastName
        ) {
          data.fullName =
            `${data.title} ${data.firstName} ${data.lastName}`;
        }

        return data;
      },
    ],
  },

  fields: [
    // ==================================
    // IDENTITÉ
    // ==================================

    {
      name: "title",
      label: "Titre",
      type: "select",
      options: [
        { label: "Docteur", value: "Dr" },
        { label: "Professeur", value: "Pr" },
        { label: "Monsieur", value: "M." },
        { label: "Madame", value: "Mme" },
      ],
    },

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
          "Généré automatiquement à partir du titre, prénom et nom.",
      },
    },

    // ==================================
    // URL PROFIL
    // ==================================

    {
      name: "slug",
      label: "Adresse de la page",
      type: "text",
      required: true,
      unique: true,
      index: true,

      admin: {
        description:
          "Adresse automatique de la fiche professionnelle.",
      },

      hooks: {
        beforeValidate: [
          ({ value, siblingData }) => {
            if (value) {
              return createSlug(String(value));
            }

            if (
              siblingData?.title &&
              siblingData?.firstName &&
              siblingData?.lastName
            ) {
              return createSlug(
                `${siblingData.firstName}-${siblingData.lastName}`
              );
            }

            return value;
          },
        ],
      },
    },

    // ==================================
    // PROFESSION
    // ==================================

    {
      name: "profession",
      label: "Profession",
      type: "select",
      required: true,

      options: [
        { label: "Médecin généraliste", value: "medecin-generaliste" },
        { label: "Gynécologue", value: "gynecologue" },
        { label: "Cardiologue", value: "cardiologue" },
        { label: "Ophtalmologue", value: "ophtalmologue" },
        { label: "Chirurgien-dentiste", value: "dentiste" },
        { label: "Kinésithérapeute", value: "kinesitherapeute" },
        { label: "Podologue", value: "podologue" },
        { label: "Diététicien(ne)", value: "dieteticien" },
        { label: "Psychomotricien(ne)", value: "psychomotricien" },
        { label: "Secrétariat", value: "secretariat" },
        { label: "Autre", value: "autre" },
      ],
    },

    // ==================================
    // VISUEL
    // ==================================

    {
      name: "emoji",
      label: "Badge visuel",
      type: "select",
      defaultValue: "stethoscope",

      options: [
        { label: "🩺 Médecine", value: "stethoscope" },
        { label: "🌸 Gynécologie", value: "flower" },
        { label: "❤️ Cardiologie", value: "heart" },
        { label: "👁️ Ophtalmologie", value: "eye" },
        { label: "🦷 Dentaire", value: "tooth" },
        { label: "🦵 Kinésithérapie", value: "leg" },
        { label: "👣 Podologie", value: "foot" },
        { label: "🥗 Diététique", value: "salad" },
        { label: "🧠 Psychomotricité", value: "brain" },
        { label: "😴 Sommeil", value: "sleep" },
        { label: "🤝 Coordination", value: "handshake" },
      ],
    },

    {
      name: "photo",
      label: "Photo",
      type: "upload",
      relationTo: "media" as any,
      access: {
        read: publicFieldAccess("photo", true),
      },
    },

    // ==================================
    // INFORMATIONS MÉTIER
    // ==================================

    {
      name: "specialty",
      label: "Spécialité / groupe",
      type: "relationship",
      relationTo: "specialties",
      access: {
        read: publicFieldAccess("specialty", true),
      },
    },

    {
      name: "shortBio",
      label: "Présentation courte",
      type: "textarea",
      maxLength: 350,
      access: {
        read: publicFieldAccess("shortBio", true),
      },
    },

    {
      name: "fullDescription",
      label: "Présentation complète",
      type: "textarea",
      access: {
        read: publicFieldAccess("fullDescription", true),
      },
    },

    {
      name: "rpps",
      label: "Numéro RPPS",
      type: "text",
      admin: {
        position: "sidebar",
      },
      access: {
        read: publicFieldAccess("rpps", false),
      },
    },

    {
      name: "cv",
      label: "CV / parcours",
      type: "textarea",
      access: {
        read: publicFieldAccess("cv", false),
      },
    },

    // ==================================
    // CONTACT
    // ==================================

    {
      name: "doctolibUrl",
      label: "Lien Doctolib",
      type: "text",
      access: {
        read: publicFieldAccess("doctolibUrl", true),
      },
    },

    {
      name: "email",
      label: "Email professionnel",
      type: "email",
      access: {
        read: publicFieldAccess("email", false),
      },
    },

    {
      name: "phone",
      label: "Téléphone",
      type: "text",
      access: {
        read: publicFieldAccess("phone", false),
      },
    },

    // ==================================
    // VISIBILITÉ INDIVIDUELLE
    // ==================================

    {
      name: "publicVisibility",
      label: "Visibilité des informations publiques",
      type: "group",

      admin: {
        description:
          "Détermine quelles informations de cette fiche peuvent être consultées publiquement. Les informations sensibles sont privées par défaut.",
      },

      access: {
        read: adminOnly,
        create: adminOnly,
        update: adminOnly,
      },

      fields: [
        {
          name: "photo",
          label: "Photographie",
          type: "checkbox",
          defaultValue: true,
        },
        {
          name: "specialty",
          label: "Spécialité / groupe",
          type: "checkbox",
          defaultValue: true,
        },
        {
          name: "shortBio",
          label: "Présentation courte",
          type: "checkbox",
          defaultValue: true,
        },
        {
          name: "fullDescription",
          label: "Présentation complète",
          type: "checkbox",
          defaultValue: true,
        },
        {
          name: "doctolibUrl",
          label: "Lien Doctolib",
          type: "checkbox",
          defaultValue: true,
        },
        {
          name: "email",
          label: "Adresse e-mail",
          type: "checkbox",
          defaultValue: false,
        },
        {
          name: "phone",
          label: "Téléphone",
          type: "checkbox",
          defaultValue: false,
        },
        {
          name: "cv",
          label: "CV / parcours",
          type: "checkbox",
          defaultValue: false,
        },
        {
          name: "rpps",
          label: "Numéro RPPS",
          type: "checkbox",
          defaultValue: false,
        },
      ],
    },

    // ==================================
    // AFFICHAGE
    // ==================================

    {
      name: "visible",
      label: "Visible sur le site",
      type: "checkbox",
      defaultValue: true,

      access: {
        read: adminOnly,
      },

      admin: {
        position: "sidebar",
      },
    },

    {
      name: "order",
      label: "Ordre d'affichage",
      type: "number",
      defaultValue: 99,

      access: {
        read: adminOnly,
      },

      admin: {
        position: "sidebar",
      },
    },
  ],
};
