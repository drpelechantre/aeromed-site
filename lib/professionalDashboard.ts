
import "server-only";

import { getPayload } from "payload";
import config from "@payload-config";
import { requireUser } from "@/lib/auth";

export type DashboardTaskStatus =
  | "todo"
  | "completed"
  | "in_progress"
  | "action_required";

export type DashboardTask = {
  id: string;
  title: string;
  description: string;
  status: DashboardTaskStatus;
  statusLabel: string;
  actionLabel: string;
  href: string | null;
  updatedAt?: string | null;
};

function getRelationId(value: unknown): string | null {
  if (
    typeof value === "number" ||
    typeof value === "string"
  ) {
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

export async function getProfessionalDashboard() {
  const user = await requireUser();

  const payload = await getPayload({ config });

  // Récupération exclusive de la contribution personnelle.

  const result = await payload.find({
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
    limit: 1,

    // Depth 1 pour récupérer la référence photographique.
    depth: 1,

    overrideAccess: true,
  });

  const contribution = result.docs[0] ?? null;

  // Récupération de la photographie privée.

  const privatePhotoId = contribution
    ? getRelationId(contribution.privatePhoto)
    : null;

  const photoUrl = privatePhotoId
    ? `/api/contributions/photo/${privatePhotoId}`
    : null;

  // Démarche : contribution au site internet.

  const contributionTask: DashboardTask = {
    id: "website-contribution",

    title: "Contribution au site internet",

    description:
      "Transmettez votre présentation, votre parcours, votre photographie et les informations relatives à votre activité professionnelle.",

    status: "todo",

    statusLabel: "À faire",

    actionLabel: "Commencer ma contribution",

    href: "/contribution",

    updatedAt: contribution?.updatedAt ?? null,
  };

  if (contribution) {
    switch (contribution.status) {
      case "review":
        contributionTask.status = "in_progress";
        contributionTask.statusLabel = "En relecture";
        break;

      case "incomplete":
        contributionTask.status = "action_required";
        contributionTask.statusLabel = "À compléter";
        break;

      case "approved":
        contributionTask.status = "completed";
        contributionTask.statusLabel = "Validée";
        break;

      case "published":
        contributionTask.status = "completed";
        contributionTask.statusLabel = "Publiée";
        break;

      default:
        contributionTask.status = "completed";
        contributionTask.statusLabel = "Transmise";
        break;
    }

    contributionTask.href = null;
    contributionTask.actionLabel = "Contribution transmise";
  }

  const tasks: DashboardTask[] = [
    contributionTask,
  ];

  // Statistiques.

  const stats = {
    total: tasks.length,

    todo: tasks.filter(
      (task) =>
        task.status === "todo" ||
        task.status === "action_required"
    ).length,

    completed: tasks.filter(
      (task) => task.status === "completed"
    ).length,

    inProgress: tasks.filter(
      (task) => task.status === "in_progress"
    ).length,
  };

  const role = user.role ?? "professional";

  // Permissions.

  const permissions = {
    canReadContributions: [
      "admin",
      "manager",
      "reader",
    ].includes(role),

    canManageContributions: [
      "admin",
      "manager",
    ].includes(role),

    canAccessAdmin: role === "admin",
  };

  // Identité.

  const firstName = user.firstName?.trim() || "";
  const lastName = user.lastName?.trim() || "";

  const fullName =
    user.fullName?.trim() ||
    [firstName, lastName].filter(Boolean).join(" ");

  const displayName = fullName || user.email;

  return {
    user: {
      id: user.id,
      fullName,
      displayName,
      firstName,
      lastName,
      email: user.email,
      role,

      // Photographie privée du professionnel.
      photoUrl,
    },

    tasks,
    stats,
    permissions,
  };
}

export type ProfessionalDashboardData =
  Awaited<ReturnType<typeof getProfessionalDashboard>>;
