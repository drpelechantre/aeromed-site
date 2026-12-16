
import type { CollectionConfig } from "payload";

export const Specialties: CollectionConfig = {
  slug: "specialties",

  labels: {
    singular: "Spécialité",
    plural: "Spécialités",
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
    useAsTitle: "name",
  },

  fields: [
    {
      name: "name",
      label: "Nom",
      type: "text",
      required: true,
    },

    {
      name: "description",
      label: "Description",
      type: "textarea",
    },

    {
      name: "doctolibUrl",
      label: "Lien Doctolib",
      type: "text",
    },

    {
      name: "logo",
      label: "Logo Aéromed",
      type: "upload",
      relationTo: "media",
    },

    {
      name: "visible",
      label: "Visible",
      type: "checkbox",
      defaultValue: true,
    },

    {
      name: "order",
      label: "Ordre",
      type: "number",
    },
  ],
};
