
import configPromise from "@payload-config";
import { getPayload } from "payload";
import { notFound } from "next/navigation";

import PageRenderer, {
  type InitialContribution,
} from "@/components/renderers/PageRenderer";

import ProfessionalNav from "@/components/professionals/ProfessionalNav";
import { requireUser } from "@/lib/auth";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

const CONTRIBUTION_FIELDS = [
  "fullName",
  "profession",
  "specialty",
  "contactEmail",
  "biography",
  "expertise",
  "qualifications",
  "career",
  "languages",
  "location",
  "phone",
  "appointmentUrl",
  "openingHours",
  "appointmentInstructions",
  "patientInstructions",
  "billing",
  "protocols",
  "projects",
  "prevention",
  "research",
  "teaching",
  "additionalContent",
  "resources",
  "suggestions",
  "dedicatedPage",
];

function getRelationId(value: unknown): string | null {
  if (typeof value === "number" || typeof value === "string") {
    return String(value);
  }

  if (
    value &&
    typeof value === "object" &&
    "id" in value &&
    (
      typeof value.id === "number" ||
      typeof value.id === "string"
    )
  ) {
    return String(value.id);
  }

  return null;
}

export default async function DynamicPage({
  params,
}: PageProps) {
  const { slug } = await params;

  // Pages réservées aux professionnels.

  const protectedPages = [
    "contribution",
  ];

  const isProtected = protectedPages.includes(slug);

  // Authentification.

  const user = isProtected
    ? await requireUser()
    : null;

  const payload = await getPayload({
    config: configPromise,
  });

  // Récupération de la page CMS.

  const result = await payload.find({
    collection: "pages" as any,
    where: {
      slug: {
        equals: slug,
      },
    },
    depth: 2,
    limit: 1,
  });

  const page = result.docs[0];

  if (!page) {
    notFound();
  }

  // Récupération de la contribution personnelle.

  let initialContribution: InitialContribution | null = null;

  if (slug === "contribution" && user) {
    const contributions = await payload.find({
      collection: "contributions",

      where: {
        and: [
          {
            submittedBy: {
              equals: user.id,
            },
          },
          {
            status: {
              not_equals: "archived",
            },
          },
        ],
      },

      sort: "-createdAt",
      limit: 2,
      depth: 1,

      overrideAccess: true,
    });

    if (contributions.docs.length > 1) {
      throw new Error(
        "Plusieurs contributions sont associées à ce compte. Une vérification administrative est nécessaire."
      );
    }

    const contribution = contributions.docs[0];

    if (contribution) {
      const fields: Record<string, string | boolean> = {};

    for (const field of CONTRIBUTION_FIELDS) {
  const value = (
    contribution as unknown as Record<string, unknown>
  )[field];

        fields[field] =
          typeof value === "boolean"
            ? value
            : typeof value === "string"
              ? value
              : "";
      }

      initialContribution = {
        id: String(contribution.id),

        fields,

        publicationConsent:
          contribution.publicationConsent === true,

        photoConsent:
          contribution.photoConsent === true,

        status: contribution.status,

        privatePhotoId:
          getRelationId(contribution.privatePhoto),
      };
    }
  }

  return (
    <>
      {/* Navigation professionnelle */}

      {isProtected && user && (
        <ProfessionalNav
          fullName={user.fullName}
          email={user.email}
          role={user.role || "professional"}
        />
      )}

      {/* Contenu de la page */}

      <PageRenderer
        blocks={page.layout}
        initialContribution={initialContribution}
      />
    </>
  );
}
