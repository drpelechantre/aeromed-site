
import type { Block } from 'payload'

export const Appointments: Block = {
  slug: 'appointments',

  labels: {
    singular: 'Prise de rendez-vous',
    plural: 'Prises de rendez-vous',
  },

  fields: [
    {
      name: 'eyebrow',
      label: 'Surtitre',
      type: 'text',
      defaultValue: 'Accès aux soins',
    },
    {
      name: 'title',
      label: 'Titre de la section',
      type: 'text',
      defaultValue: 'Prendre rendez-vous',
      required: true,
    },
    {
      name: 'description',
      label: 'Introduction',
      type: 'textarea',
    },
    {
      name: 'specialties',
      label: 'Spécialités',
      type: 'array',
      labels: {
        singular: 'Spécialité',
        plural: 'Spécialités',
      },
      fields: [
        {
          name: 'name',
          label: 'Nom de la spécialité',
          type: 'text',
          required: true,
        },
        {
          name: 'icon',
          label: 'Icône ou emoji',
          type: 'text',
        },
        {
          name: 'description',
          label: 'Modalités de prise de rendez-vous',
          type: 'textarea',
        },
        {
          name: 'doctolibUrl',
          label: 'Lien Doctolib',
          type: 'text',
        },
        {
          name: 'bookingUrl',
          label: 'Autre lien de réservation',
          type: 'text',
        },
        {
          name: 'phone',
          label: 'Téléphone',
          type: 'text',
        },
        {
          name: 'email',
          label: 'Adresse e-mail',
          type: 'email',
        },
        {
          name: 'instructions',
          label: 'Consignes particulières',
          type: 'textarea',
        },
        {
          name: 'active',
          label: 'Afficher cette spécialité',
          type: 'checkbox',
          defaultValue: true,
        },
      ],
    },
  ],
}
