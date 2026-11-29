/*
  Sends email through the Resend HTTP API (https://resend.com).
  Render blocks SMTP ports, so Gmail/nodemailer cannot work there; Resend uses
  normal HTTPS (port 443), which is always allowed. No extra package needed.

  Needs in .env / Render:
    RESEND_API_KEY=re_xxxxxxxx
    EMAIL_FROM=Krushi Seva <noreply@your-verified-domain.com>
  (Until you verify a domain in Resend, use EMAIL_FROM=onboarding@resend.dev -
   Resend then only delivers to your own account email.)
*/

export function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY);
}

export async function sendEmail({ to, subject, html }) {
  // in tests nothing is sent; the message is kept so tests can check it
  if (process.env.NODE_ENV === "test") {
    (globalThis.__sentEmails ||= []).push({ to, subject, html });
    return;
  }

  if (!isEmailConfigured()) {
    throw new Error("RESEND_API_KEY is not set");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "Krushi Seva <onboarding@resend.dev>",
        to: [to],
        subject,
        html
      })
    });

    if (!response.ok) {
      const detail = (await response.text()).slice(0, 200);
      throw new Error(`Resend ${response.status}: ${detail}`);
    }
  } finally {
    clearTimeout(timer);
  }
}
