
import AppointmentsSection from "@/components/appointments/AppointmentsSection";
import type { Page } from "@/payload-types";

type AppointmentsBlock = Extract<
  NonNullable<Page["layout"]>[number],
  { blockType: "appointments" }
>;

export default function AppointmentsRenderer({
  block,
}: {
  block: AppointmentsBlock;
}) {
  return (
    <AppointmentsSection
      eyebrow={block.eyebrow ?? undefined}
      title={block.title}
      description={block.description ?? undefined}
      specialties={block.specialties ?? []}
    />
  );
}
