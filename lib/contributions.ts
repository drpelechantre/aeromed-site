
import "server-only";

import { getPayload } from "payload";
import config from "@payload-config";

import { requireUser } from "@/lib/auth";

const READER_ROLES = [
  "admin",
  "manager",
  "reader",
] as const;

// Récupération de toutes les contributions

export async function getContributions() {
  const user = await requireUser([
    ...READER_ROLES,
  ]);

  const payload = await getPayload({ config });

  const result = await payload.find({
    collection: "contributions",

    sort: "-createdAt",

    pagination: false,

    depth: 0,

    overrideAccess: false,

    user,
  });

  return result.docs;
}

// Récupération d'une contribution individuelle

export async function getContributionById(
  id: number
) {
  const user = await requireUser([
    ...READER_ROLES,
  ]);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return null;
  }

  const payload = await getPayload({ config });

  const result = await payload.find({
    collection: "contributions",

    where: {
      id: {
        equals: id,
      },
    },

    limit: 1,

    depth: 0,

    overrideAccess: false,

    user,
  });

  return result.docs[0] ?? null;
}

// Calcul des statistiques

export async function getContributionStats() {
  const contributions = await getContributions();

  return {
    total: contributions.length,

    pending: contributions.filter(
      (item) => item.status === "pending"
    ).length,

    review: contributions.filter(
      (item) => item.status === "review"
    ).length,

    incomplete: contributions.filter(
      (item) => item.status === "incomplete"
    ).length,

    approved: contributions.filter(
      (item) => item.status === "approved"
    ).length,

    published: contributions.filter(
      (item) => item.status === "published"
    ).length,

    archived: contributions.filter(
      (item) => item.status === "archived"
    ).length,
  };
}
