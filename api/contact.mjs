function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function parseJsonBody(req) {
  if (req.body && typeof req.body === "object") {
    return req.body;
  }
  if (typeof req.body === "string" && req.body.trim()) {
    return JSON.parse(req.body);
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      ok: false,
      error: "Email service is not configured on the server.",
    });
  }

  let body;
  try {
    body = await parseJsonBody(req);
  } catch {
    return res.status(400).json({ ok: false, error: "Invalid JSON request body." });
  }

  // Honeypot field: silently ignore automated spam bots
  if (body.website && String(body.website).trim() !== "") {
    return res.status(200).json({ ok: true });
  }

  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  const message = String(body.message || "").trim();

  if (!name || !email || !message) {
    return res.status(400).json({
      ok: false,
      error: "Please provide your name, email, and message.",
    });
  }

  if (name.length > 120 || email.length > 180 || message.length > 4000) {
    return res.status(400).json({
      ok: false,
      error: "Input exceeds maximum allowed length.",
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      ok: false,
      error: "Please enter a valid email address.",
    });
  }

  const cleanSubjectName = name.replace(/[\r\n]+/g, " ");
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br>");

  const fromAddress =
    process.env.RESEND_FROM_EMAIL || "Sanduni Portfolio <onboarding@resend.dev>";
  const toAddress =
    process.env.CONTACT_TO_EMAIL || "sanduniwidurangika@gmail.com";

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #161615; background: #faf9f5; border: 1px solid #e5e2da; border-radius: 12px;">
      <p style="margin: 0 0 8px; font-size: 12px; letter-spacing: 0.06em; text-transform: uppercase; color: #1f5c44; font-weight: 600;">New Portfolio Inquiry</p>
      <h2 style="margin: 0 0 18px; font-size: 20px; font-weight: 600; color: #161615;">Message from ${safeName}</h2>
      <div style="padding: 16px; background: #ffffff; border: 1px solid #e5e2da; border-radius: 8px; font-size: 15px; line-height: 1.65; color: #2b2a27;">
        ${safeMessage}
      </div>
      <p style="margin: 18px 0 0; font-size: 13px; color: #52504b;">
        <strong>Sender:</strong> ${safeName} &lt;<a href="mailto:${safeEmail}" style="color: #1f5c44;">${safeEmail}</a>&gt;<br>
        <span style="color: #76736c;">Hit Reply to respond directly to ${safeName}.</span>
      </p>
    </div>
  `;

  const text = `New Portfolio Inquiry from ${name} (${email})\n\n${message}\n\n---\nReply directly to this email to respond to ${name}.`;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [toAddress],
        reply_to: email,
        subject: `Portfolio Inquiry — ${cleanSubjectName}`,
        html,
        text,
      }),
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      return res.status(response.status >= 400 && response.status < 600 ? response.status : 502).json({
        ok: false,
        error: result.message || "Unable to send email right now. Please try again.",
      });
    }

    return res.status(200).json({ ok: true, id: result.id });
  } catch {
    return res.status(502).json({
      ok: false,
      error: "Network error while sending message. Please try again.",
    });
  }
}
