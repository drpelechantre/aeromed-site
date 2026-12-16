
import ContributionForm from "@/components/sections/ContributionForm";
import type { InitialContribution } from "../PageRenderer";

type Props = {
  block: {
    [key: string]: unknown;
    eyebrow?: string | null;
    title?: string | null;
    description?: string | null;
    showProgress?: boolean | null;
    successTitle?: string | null;
    successMessage?: string | null;
  };
  initialContribution?: InitialContribution | null;
};

export default function ContributionFormRenderer({
  block,
  initialContribution,
}: Props) {
  return (
    <ContributionForm
      eyebrow={block.eyebrow ?? undefined}
      title={block.title ?? undefined}
      description={block.description ?? undefined}
      showProgress={block.showProgress ?? true}
      successTitle={block.successTitle ?? undefined}
      successMessage={block.successMessage ?? undefined}
      initialContribution={initialContribution}
    />
  );
}

