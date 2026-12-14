
import type { Block } from "payload";

export const ContactFormBlock: Block = {
  slug: "contactForm",

  labels: {
    singular: "Formulaire de contact",
    plural: "Formulaires de contact",
  },

  fields: [
    {
      name: "eyebrow",
      type: "text",
      label: "Surtitre",
      defaultValue: "Échanger avec Aéromed",
    },
    {
      name: "title",
      type: "text",
      label: "Titre",
      required: true,
      defaultValue: "Contact institutionnel et professionnel",
    },
    {
      name: "description",
      type: "textarea",
      label: "Texte d'introduction",
      defaultValue:
        "Vous souhaitez échanger avec la Maison de Santé Aéromed au sujet d'un partenariat, d'un projet, d'une collaboration professionnelle ou de son fonctionnement ?",
    },
    {
      name: "subjects",
      type: "array",
      label: "Motifs de contact",
      required: true,
      minRows: 1,
      fields: [
        {
          name: "label",
          type: "text",
          label: "Motif",
          required: true,
        },
      ],
      defaultValue: [
        { label: "Partenariat et collaboration" },
        { label: "Recrutement et installation" },
        { label: "Recherche et projets de santé" },
        { label: "Formation et accueil d'étudiants" },
        { label: "Relations institutionnelles" },
        { label: "Presse et communication" },
        { label: "Fonctionnement général de la MSP" },
        { label: "Autre demande non médicale" },
      ],
    },
    {
      name: "buttonLabel",
      type: "text",
      label: "Texte du bouton",
      defaultValue: "Envoyer mon message",
    },
    {
      name: "successMessage",
      type: "textarea",
      label: "Message de confirmation",
      defaultValue:
        "Votre message a bien été transmis à la Maison de Santé Aéromed. Nous vous remercions pour votre prise de contact.",
    },
  ],
};
