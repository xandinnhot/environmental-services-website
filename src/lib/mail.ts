import "server-only";
import nodemailer from "nodemailer";
export async function notify(
  subject: string,
  text: string,
  recipient = process.env.MAIL_TO,
) {
  const host = process.env.SMTP_HOST,
    from = process.env.MAIL_FROM;
  if (!host || !from || !recipient) return false;
  const port = Number(process.env.SMTP_PORT || 587);
  try {
    const transport = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      requireTLS: port !== 465,
      connectionTimeout: 4000,
      greetingTimeout: 4000,
      socketTimeout: 5000,
      ...(process.env.SMTP_USER && process.env.SMTP_PASSWORD
        ? {
            auth: {
              user: process.env.SMTP_USER,
              pass: process.env.SMTP_PASSWORD,
            },
          }
        : {}),
    });
    await transport.sendMail({ from, to: recipient, subject, text });
    return true;
  } catch {
    console.error("Falha no provedor de e-mail.");
    return false;
  }
}
