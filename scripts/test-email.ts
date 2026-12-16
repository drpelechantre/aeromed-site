import nextEnv from "@next/env";

const { loadEnvConfig } = nextEnv;

loadEnvConfig(process.cwd(), true);

async function main() {
  const recipient = process.argv[2]?.trim();

  if (!recipient) {
    throw new Error(
      "Veuillez renseigner une adresse e-mail destinataire."
    );
  }

  if (!process.env.RESEND_API_KEY) {
    throw new Error(
      "La clé API Resend n'est pas configurée."
    );
  }

  const { getPayload } = await import("payload");

  const { default: config } = await import(
    "../payload.config"
  );

  const payload = await getPayload({ config });

  console.log("Envoi de l'e-mail de test...");

  const result = await payload.sendEmail({
    to: recipient,

    subject: "Aéromed — Test du service de messagerie",

    text: "Félicitations ! Le service de messagerie Aéromed est opérationnel.",

    html: `
      <div style="
        background-color: #F8FAF9;
        padding: 40px 20px;
        font-family: Arial, sans-serif;
      ">

        <div style="
          max-width: 560px;
          margin: auto;
          background-color: #FFFFFF;
          border-radius: 24px;
          overflow: hidden;
          border: 1px solid #E2E8F0;
        ">

          <div style="
            height: 6px;
            background-color: #719F8B;
          "></div>

          <div style="padding: 40px;">

            <p style="
              color: #719F8B;
              font-size: 12px;
              letter-spacing: 3px;
              font-weight: bold;
              text-align: center;
            ">
              MAISON DE SANTÉ
            </p>

            <h1 style="
              color: #527D68;
              font-size: 32px;
              text-align: center;
              margin-top: 10px;
            ">
              AÉROMED
            </h1>

            <hr style="
              border: none;
              border-top: 1px solid #E2E8F0;
              margin: 30px 0;
            " />

            <h2 style="color: #0F172A;">
              Votre messagerie est opérationnelle !
            </h2>

            <p style="
              color: #64748B;
              font-size: 15px;
              line-height: 1.7;
            ">
              Ce message a été envoyé automatiquement
              depuis le site internet de la Maison de
              Santé Aéromed via Payload CMS et Resend.
            </p>

            <div style="
              background-color: #F0F5F2;
              color: #527D68;
              border-radius: 12px;
              padding: 20px;
              margin: 25px 0;
              line-height: 1.8;
            ">
              La réception de ce message confirme
              le bon fonctionnement de notre nouveau
              service d'envoi d'e-mails.
            </div>

            <a
              href="https://www.msp-aeromed.fr"
              style="
                display: block;
                background-color: #719F8B;
                color: white;
                text-decoration: none;
                padding: 16px;
                border-radius: 12px;
                text-align: center;
                font-weight: bold;
              "
            >
              Découvrir le site Aéromed
            </a>

            <p style="
              color: #94A3B8;
              font-size: 12px;
              text-align: center;
              margin-top: 35px;
              line-height: 1.8;
            ">
              Maison de Santé Pluriprofessionnelle Aéromed
              <br />
              2 rue Jean Séguéla — 31300 Toulouse
              <br />
              Message automatique de test
            </p>

          </div>

        </div>

      </div>
    `,
  });

  console.log("Résultat de l'envoi :", result);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Erreur d'envoi :", error);
    process.exit(1);
  });
