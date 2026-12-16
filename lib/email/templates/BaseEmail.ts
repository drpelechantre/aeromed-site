
type BaseEmailProps = {
  eyebrow?: string;
  title: string;
  preheader?: string;
  paragraphs: string[];
  buttonLabel?: string;
  buttonUrl?: string;
  notice?: string;
  footerNote?: string;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function validateButtonUrl(value: string): string {
  const url = new URL(value);

  const isLocalDevelopment =
    process.env.NODE_ENV !== "production" &&
    url.hostname === "localhost" &&
    url.protocol === "http:";

  if (url.protocol !== "https:" && !isLocalDevelopment) {
    throw new Error(
      "Les liens des e-mails doivent utiliser HTTPS."
    );
  }

  return escapeHtml(url.toString());
}

export function BaseEmail({
  eyebrow = "Maison de Santé Aéromed",
  title,
  preheader,
  paragraphs,
  buttonLabel,
  buttonUrl,
  notice,
  footerNote = "Ceci est un message automatique. Merci de ne pas y répondre directement.",
}: BaseEmailProps): string {

  const content = paragraphs
    .map(
      (paragraph) => `
        <p style="
          margin: 0 0 18px;
          color: #475569;
          font-size: 15px;
          line-height: 1.8;
        ">
          ${escapeHtml(paragraph).replace(/\n/g, "<br />")}
        </p>
      `
    )
    .join("");

  const button =
    buttonLabel && buttonUrl
      ? `
        <table
          role="presentation"
          width="100%"
          cellspacing="0"
          cellpadding="0"
          style="margin: 28px 0;"
        >
          <tr>
            <td
              align="center"
              bgcolor="#527D68"
              style="border-radius: 12px;"
            >
              <a
                href="${validateButtonUrl(buttonUrl)}"
                style="
                  display: block;
                  padding: 17px 24px;
                  color: #FFFFFF;
                  font-size: 14px;
                  font-weight: bold;
                  text-decoration: none;
                  border-radius: 12px;
                "
              >
                ${escapeHtml(buttonLabel)}
              </a>
            </td>
          </tr>
        </table>
      `
      : "";

  const noticeBlock = notice
    ? `
      <table
        role="presentation"
        width="100%"
        cellspacing="0"
        cellpadding="0"
        style="margin: 26px 0;"
      >
        <tr>
          <td style="
            background-color: #F0F5F2;
            border: 1px solid #DCE8E0;
            border-radius: 12px;
            padding: 18px;
            color: #527D68;
            font-size: 13px;
            line-height: 1.7;
          ">
            ${escapeHtml(notice)}
          </td>
        </tr>
      </table>
    `
    : "";

  return `
    <!DOCTYPE html>

    <html lang="fr">

      <head>

        <meta charset="UTF-8" />

        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0"
        />

        <title>${escapeHtml(title)}</title>

      </head>

      <body style="
        margin: 0;
        padding: 0;
        background-color: #F0F5F2;
        font-family: Arial, Helvetica, sans-serif;
        -webkit-text-size-adjust: 100%;
      ">

        <!-- Texte d'aperçu -->

        <div style="
          display: none;
          max-height: 0;
          overflow: hidden;
          opacity: 0;
          mso-hide: all;
        ">
          ${escapeHtml(preheader || title)}
        </div>

        <!-- Conteneur principal -->

        <table
          role="presentation"
          width="100%"
          cellspacing="0"
          cellpadding="0"
          bgcolor="#F0F5F2"
        >

          <tr>

            <td
              align="center"
              style="padding: 40px 16px;"
            >

              <table
                role="presentation"
                width="100%"
                cellspacing="0"
                cellpadding="0"
                style="
                  max-width: 580px;
                  background-color: #FFFFFF;
                  border: 1px solid #E2E8F0;
                  border-radius: 24px;
                  overflow: hidden;
                "
              >

                <!-- Bandeau Aéromed -->

                <tr>
                  <td
                    height="6"
                    bgcolor="#719F8B"
                    style="
                      background: linear-gradient(
                        90deg,
                        #719F8B,
                        #88B69A,
                        #6A95BC
                      );
                    "
                  ></td>
                </tr>

                <!-- En-tête -->

                <tr>

                  <td
                    align="center"
                    style="padding: 38px 28px 28px;"
                  >

                    <p style="
                      margin: 0;
                      font-size: 32px;
                      font-weight: bold;
                      letter-spacing: 3px;
                      color: #527D68;
                    ">
                      AÉROMED
                    </p>

                    <p style="
                      margin: 10px 0 0;
                      font-size: 10px;
                      letter-spacing: 1.5px;
                      line-height: 1.6;
                      color: #64748B;
                    ">
                      MAISON DE SANTÉ PLURIPROFESSIONNELLE
                    </p>

                  </td>

                </tr>

                <!-- Corps du message -->

                <tr>

                  <td style="padding: 0 32px 32px;">

                    <div style="
                      border-top: 1px solid #E2E8F0;
                      padding-top: 30px;
                    ">

                      <p style="
                        margin: 0 0 12px;
                        color: #527D68;
                        font-size: 11px;
                        font-weight: bold;
                        text-transform: uppercase;
                        letter-spacing: 2px;
                      ">
                        ${escapeHtml(eyebrow)}
                      </p>

                      <h1 style="
                        margin: 0 0 26px;
                        color: #0F172A;
                        font-size: 26px;
                        font-weight: bold;
                        line-height: 1.3;
                      ">
                        ${escapeHtml(title)}
                      </h1>

                      ${content}

                      ${button}

                      ${noticeBlock}

                    </div>

                  </td>

                </tr>

                <!-- Pied de page -->

                <tr>

                  <td
                    align="center"
                    bgcolor="#F8FAF9"
                    style="
                      padding: 28px 24px;
                      border-top: 1px solid #E2E8F0;
                    "
                  >

                    <p style="
                      margin: 0;
                      color: #475569;
                      font-size: 12px;
                      font-weight: bold;
                      line-height: 1.7;
                    ">
                      Maison de Santé Pluriprofessionnelle
                      Aéromed
                    </p>

                    <p style="
                      margin: 6px 0 0;
                      color: #64748B;
                      font-size: 12px;
                      line-height: 1.7;
                    ">
                      2 rue Jean Séguéla
                      <br />
                      31300 Toulouse
                    </p>

                    <p style="margin: 12px 0;">

                      <a
                        href="https://www.msp-aeromed.fr"
                        style="
                          color: #527D68;
                          font-size: 12px;
                          text-decoration: none;
                          font-weight: bold;
                        "
                      >
                        www.msp-aeromed.fr
                      </a>

                    </p>

                    <p style="
                      margin: 16px 0 0;
                      color: #64748B;
                      font-size: 11px;
                      line-height: 1.7;
                    ">
                      ${escapeHtml(footerNote)}
                    </p>

                  </td>

                </tr>

              </table>

            </td>

          </tr>

        </table>

      </body>

    </html>
  `;
}
