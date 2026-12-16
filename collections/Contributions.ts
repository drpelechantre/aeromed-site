
import type { CollectionConfig } from "payload";

export const Contributions: CollectionConfig = {
  slug: "contributions",

  labels: {
    singular: "Contribution",
    plural: "Contributions",
  },

  admin: {
    useAsTitle: "fullName",
    group: "Contributions",

    defaultColumns: [
      "fullName",
      "profession",
      "status",
      "submittedBy",
      "createdAt",
    ],
  },

  // Permissions

  access: {
    create: ({ req: { user } }) =>
      user?.role === "admin" ||
      user?.role === "manager",

    read: ({ req: { user } }) =>
      user?.role === "admin" ||
      user?.role === "manager" ||
      user?.role === "reader",

    update: ({ req: { user } }) =>
      user?.role === "admin" ||
      user?.role === "manager",

    delete: ({ req: { user } }) =>
      user?.role === "admin",
  },

  timestamps: true,

  fields: [
    // Statut de la contribution

    {
      name: "status",
      label: "Statut de la contribution",
      type: "select",
      defaultValue: "pending",
      required: true,
	  
	  access: {
  create: () => false,
  update: () => false,
},

      admin: {
        position: "sidebar",
		  readOnly: true,
		   description:
      "Statut géré depuis l'espace sécurisé de gestion des contributions.",
      },

      options: [
        {
          label: "En attente de validation",
          value: "pending",
        },
        {
          label: "En cours de traitement",
          value: "review",
        },
        {
          label: "À compléter",
          value: "incomplete",
        },
        {
          label: "Validée",
          value: "approved",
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
    },

    // Compte à l'origine de la contribution

    {
      name: "submittedBy",
      label: "Contribution transmise par",
      type: "relationship",
      relationTo: "users",

      access: {
        create: () => false,
        update: () => false,
      },

      admin: {
        position: "sidebar",
        readOnly: true,

        description:
          "Compte utilisateur ayant transmis le questionnaire.",
      },
    },

    // Onglets du questionnaire

    {
      type: "tabs",

      tabs: [
        // IDENTITÉ

        {
          label: "Identité",

          fields: [
            {
              name: "fullName",
              label: "Nom et prénom",
              type: "text",
              required: true,
            },

            {
              name: "profession",
              label: "Profession",
              type: "text",
              required: true,
            },

            {
              name: "specialty",
              label: "Spécialité",
              type: "text",
            },

            {
              name: "contactEmail",
              label: "E-mail de contact interne",
              type: "email",

              admin: {
                description:
                  "Non destiné à la publication.",
              },
            },

            {
              name: "photo",
              label: "Photographie publique existante",
              type: "upload",
              relationTo: "media",

              admin: {
                description:
                  "Ancien champ conservé pour préserver les données existantes.",
                readOnly: true,
              },

              access: {
                create: () => false,
                update: () => false,
              },
            },

            {
              name: "privatePhoto",
              label: "Photographie professionnelle privée",
              type: "relationship",
              relationTo: "contribution-media",

              access: {
                create: () => false,
                update: () => false,
              },

              admin: {
                readOnly: true,

                description:
                  "Photographie transmise depuis le formulaire et conservée dans un espace de stockage privé.",
              },
            },
          ],
        },

        // PRÉSENTATION

        {
          label: "Présentation",

          fields: [
            {
              name: "biography",
              label: "Présentation professionnelle",
              type: "textarea",
            },

            {
              name: "expertise",
              label: "Activités et compétences spécifiques",
              type: "textarea",
            },

            {
              name: "qualifications",
              label: "Diplômes et formations",
              type: "textarea",
            },

            {
              name: "career",
              label: "Parcours professionnel",
              type: "textarea",
            },

            {
              name: "languages",
              label: "Langues parlées",
              type: "text",
            },
          ],
        },

        // INFORMATIONS PRATIQUES

        {
          label: "Informations pratiques",

          fields: [
            {
              name: "location",
              label: "Pôle, étage et localisation",
              type: "text",
            },

            {
              name: "phone",
              label: "Téléphone professionnel",
              type: "text",
            },

            {
              name: "appointmentUrl",
              label: "Lien de prise de rendez-vous",
              type: "text",
            },

            {
              name: "openingHours",
              label: "Jours et horaires de consultation",
              type: "textarea",
            },

            {
              name: "appointmentInstructions",
              label: "Modalités de prise de rendez-vous",
              type: "textarea",
            },

            {
              name: "patientInstructions",
              label: "Informations utiles aux patients",
              type: "textarea",
            },

            {
              name: "billing",
              label: "Conventionnement et tarifs",
              type: "textarea",
            },
          ],
        },

        // VIE DE LA MSP

        {
          label: "Vie de la MSP",

          fields: [
            {
              name: "protocols",
              label: "Protocoles pluriprofessionnels",
              type: "textarea",
            },

            {
              name: "projects",
              label: "Projets de santé",
              type: "textarea",
            },

            {
              name: "prevention",
              label: "Actions de prévention",
              type: "textarea",
            },

            {
              name: "research",
              label: "Activités de recherche",
              type: "textarea",
            },

            {
              name: "teaching",
              label: "Pédagogie et accueil de stagiaires",
              type: "textarea",
            },
          ],
        },

        // CONTENUS COMPLÉMENTAIRES

        {
          label: "Contenus complémentaires",

          fields: [
            {
              name: "dedicatedPage",
              label: "Souhait de disposer d’une page dédiée",
              type: "checkbox",
              defaultValue: false,
            },

            {
              name: "additionalContent",
              label: "Contenus complémentaires à publier",
              type: "textarea",
            },

            {
              name: "resources",
              label: "Liens et ressources utiles",
              type: "textarea",
            },

            {
              name: "suggestions",
              label: "Suggestions pour le site internet",
              type: "textarea",
            },
          ],
        },

        // AUTORISATIONS

        {
          label: "Autorisations",

          fields: [
            {
              name: "publicationConsent",
              label: "Autorisation de publication des informations",
              type: "checkbox",
              defaultValue: false,

              access: {
                create: () => false,
                update: () => false,
              },

              admin: {
                readOnly: true,
                description:
                  "Autorisation renseignée par le professionnel lors de la transmission du questionnaire.",
              },
            },

            {
              name: "photoConsent",
              label: "Autorisation de publication de la photographie",
              type: "checkbox",
              defaultValue: false,

              access: {
                create: () => false,
                update: () => false,
              },

              admin: {
                readOnly: true,
                description:
                  "Consentement spécifique à la publication de la photographie.",
              },
            },
          ],
        },

        // SUIVI ADMINISTRATIF

        {
          label: "Suivi administratif",

          fields: [
            {
              name: "reviewedBy",
              label: "Contribution validée par",
              type: "relationship",
              relationTo: "users",

              access: {
                create: () => false,
                update: () => false,
              },

              admin: {
                readOnly: true,
              },
            },

            {
              name: "reviewedAt",
              label: "Date de validation",
              type: "date",

              access: {
                create: () => false,
                update: () => false,
              },

              admin: {
                readOnly: true,

                date: {
                  pickerAppearance: "dayAndTime",
                },
              },
            },

            {
              name: "publishedAt",
              label: "Date de publication",
              type: "date",

              access: {
                create: () => false,
                update: () => false,
              },

              admin: {
                readOnly: true,

                date: {
                  pickerAppearance: "dayAndTime",
                },
              },
            },

            {
              name: "internalNotes",
              label: "Notes internes",
              type: "textarea",

              access: {
                read: ({ req: { user } }) =>
                  user?.role === "admin" ||
                  user?.role === "manager",
              },

              admin: {
                description:
                  "Non destiné à la publication. Réservé aux administrateurs et gestionnaires.",
              },
            },
          ],
        },
      ],
    },
  ],
};
