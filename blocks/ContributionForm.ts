
import type { Block } from 'payload'

export const ContributionForm: Block = {
  slug: 'contributionForm',

  labels: {
    singular: 'Formulaire de contribution',
    plural: 'Formulaires de contribution',
  },

  fields: [
    {
      name: 'eyebrow',
      label: 'Sur-titre',
      type: 'text',
      defaultValue: 'Espace professionnels',
    },
    {
      name: 'title',
      label: 'Titre',
      type: 'text',
      required: true,
      defaultValue: 'Construisons ensemble notre site',
    },
    {
      name: 'description',
      label: 'Description',
      type: 'textarea',
      defaultValue:
        'Renseignez les informations que vous souhaitez partager sur le site internet de la Maison de Santé Aéromed.',
    },
    {
      name: 'showProgress',
      label: 'Afficher la barre de progression',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'successTitle',
      label: 'Titre de confirmation',
      type: 'text',
      defaultValue: 'Merci pour votre contribution !',
    },
    {
      name: 'successMessage',
      label: 'Message de confirmation',
      type: 'textarea',
      defaultValue:
        'Vos informations ont bien été transmises. Elles seront relues avant leur publication sur le site internet.',
    },
  ],
}
