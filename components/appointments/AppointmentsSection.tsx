
import SectionTitle from "@/components/sections/SectionTitle";

type Specialty = {
  id?: string | number | null;
  name: string;
  icon?: string | null;
  description?: string | null;
  doctolibUrl?: string | null;
  bookingUrl?: string | null;
  phone?: string | null;
  email?: string | null;
  instructions?: string | null;
  active?: boolean | null;
};

type Props = {
  eyebrow?: string;
  title?: string;
  description?: string;
  specialties: Specialty[];
};

function validUrl(value?: string | null) {
  if (!value) return null;

  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol)
      ? url.href
      : null;
  } catch {
    return null;
  }
}

export default function AppointmentsSection({
  eyebrow = "Accès aux soins",
  title = "Prendre rendez-vous",
  description,
  specialties = [],
}: Props) {
  const visibleSpecialties = specialties.filter(
    (specialty) => specialty.active !== false
  );

  return (
    <section className="py-16 lg:py-24 bg-[#F8FAF9]">
      <div className="max-w-7xl mx-auto px-6">

        <SectionTitle
          eyebrow={eyebrow}
          title={title}
          description={description}
        />

        <div className="mt-12 space-y-4">
          {visibleSpecialties.map((specialty, index) => {
            const doctolib = validUrl(specialty.doctolibUrl);
            const booking = validUrl(specialty.bookingUrl);

            return (
              <article
                key={specialty.id ?? index}
                className="group rounded-[28px] bg-white border border-slate-200/70 p-6 lg:p-8 shadow-sm hover:shadow-md hover:border-[#88B69A]/50 transition-all duration-300"
              >
                <div className="flex flex-col lg:flex-row lg:items-center gap-6">

                  {/* Présentation de la spécialité */}
                  <div className="flex items-start gap-5 flex-1 min-w-0">

                    <div className="shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br from-[#E8F1EB] to-[#E8EEF6] flex items-center justify-center text-2xl">
                      <span aria-hidden="true">
                        {specialty.icon || "✚"}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-xl font-semibold tracking-tight text-slate-900">
                        {specialty.name}
                      </h3>

                      {specialty.description && (
                        <p className="mt-2 text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                          {specialty.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Modalités de réservation */}
                  <div className="flex flex-wrap items-center gap-3 lg:justify-end">

                    {doctolib && (
                      <a
                        href={doctolib}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0596DE] px-5 py-3 text-sm font-semibold text-white hover:bg-[#007EBB] transition-colors"
                      >
                        Doctolib ↗
                      </a>
                    )}

                    {booking && (
                      <a
                        href={booking}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white hover:bg-slate-700 transition-colors"
                      >
                        Réserver en ligne ↗
                      </a>
                    )}

                    {specialty.phone && (
                      <a
                        href={`tel:${specialty.phone.replace(/[^\d+]/g, "")}`}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 hover:bg-[#E8F1EB] transition-colors"
                      >
                        ☎ {specialty.phone}
                      </a>
                    )}

                    {specialty.email && (
                      <a
                        href={`mailto:${specialty.email}`}
                        className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                      >
                        Contacter par e-mail
                      </a>
                    )}

                    {!doctolib &&
                      !booking &&
                      !specialty.phone &&
                      !specialty.email &&
                      !specialty.description &&
                      !specialty.instructions && (
                        <a
                          href="/contact"
                          className="text-sm font-medium text-[#5D89AD] hover:underline"
                        >
                          Nous contacter →
                        </a>
                      )}

                  </div>
                </div>

                {/* Consignes particulières */}
                {specialty.instructions && (
                  <div className="mt-5 rounded-2xl bg-[#F4F7F6] px-5 py-4">
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Informations utiles
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                      {specialty.instructions}
                    </p>
                  </div>
                )}

              </article>
            );
          })}
        </div>

      </div>
    </section>
  );
}
