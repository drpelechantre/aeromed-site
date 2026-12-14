
import ContactForm from "@/components/forms/ContactForm";

type Props = {
  block: {
    eyebrow?: string;
    title?: string;
    description?: string;
    subjects?: {
      label: string;
    }[];
    buttonLabel?: string;
    successMessage?: string;
  };
};

export default function ContactFormRenderer({
  block,
}: Props) {
  return (
    <ContactForm
      eyebrow={block.eyebrow}
      title={block.title}
      description={block.description}
      subjects={block.subjects}
      buttonLabel={block.buttonLabel}
      successMessage={block.successMessage}
    />
  );
}
