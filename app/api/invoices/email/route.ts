import { NextResponse } from "next/server";
import { z } from "zod";

import { formatCurrency } from "@/lib/format";

export const runtime = "nodejs";

const itemSchema = z.object({
  productId: z.string().min(1),
  title: z.string().min(1),
  image: z.string().nullable(),
  price: z.number().nonnegative(),
  qty: z.number().int().positive(),
});

const payloadSchema = z.object({
  orderId: z.string().min(1),
  total: z.number().nonnegative(),
  items: z.array(itemSchema).min(1),
  customer: z.object({
    name: z.string().min(1),
    email: z.string().email(),
    phone: z.string().min(1),
  }),
  shipping: z.object({
    address: z.string().min(1),
    city: z.string().min(1),
  }),
});

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function buildInvoiceText(payload: z.infer<typeof payloadSchema>) {
  const lines: string[] = [];
  lines.push(`Invoice for order ${payload.orderId}`);
  lines.push("");
  lines.push("Items:");
  for (const item of payload.items) {
    lines.push(`- ${item.title} x${item.qty}: ${formatCurrency(item.price * item.qty)}`);
  }
  lines.push("");
  lines.push(`Total: ${formatCurrency(payload.total)}`);
  lines.push("");
  lines.push("Customer:");
  lines.push(payload.customer.name);
  lines.push(payload.customer.email);
  lines.push(payload.customer.phone);
  lines.push("");
  lines.push("Shipping:");
  lines.push(payload.shipping.address);
  lines.push(payload.shipping.city);
  return lines.join("\n");
}

function buildInvoiceHtml(payload: z.infer<typeof payloadSchema>) {
  const rows = payload.items
    .map(
      (item) =>
        `<tr>` +
        `<td style="padding:8px 0;border-bottom:1px solid #e5e7eb;">${escapeHtml(item.title)}</td>` +
        `<td style="padding:8px 0;border-bottom:1px solid #e5e7eb;text-align:center;">${item.qty}</td>` +
        `<td style="padding:8px 0;border-bottom:1px solid #e5e7eb;text-align:right;">${escapeHtml(
          formatCurrency(item.price * item.qty),
        )}</td>` +
        `</tr>`,
    )
    .join("");

  return (
    `<!doctype html>` +
    `<html>` +
    `<body style="font-family:Arial,sans-serif;background:#f8fafc;color:#0f172a;padding:24px;">` +
    `<div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:20px;">` +
    `<h2 style="margin:0 0 12px;">Invoice</h2>` +
    `<p style="margin:0 0 16px;color:#475569;">Order ${escapeHtml(payload.orderId)}</p>` +
    `<table style="width:100%;border-collapse:collapse;">` +
    `<thead>` +
    `<tr>` +
    `<th style="text-align:left;padding:0 0 8px;border-bottom:1px solid #e2e8f0;">Item</th>` +
    `<th style="text-align:center;padding:0 0 8px;border-bottom:1px solid #e2e8f0;">Qty</th>` +
    `<th style="text-align:right;padding:0 0 8px;border-bottom:1px solid #e2e8f0;">Amount</th>` +
    `</tr>` +
    `</thead>` +
    `<tbody>${rows}</tbody>` +
    `</table>` +
    `<p style="margin:16px 0 0;text-align:right;font-weight:700;">Total: ${escapeHtml(
      formatCurrency(payload.total),
    )}</p>` +
    `<hr style="border:none;border-top:1px solid #e2e8f0;margin:18px 0;" />` +
    `<p style="margin:0 0 4px;font-weight:600;">Customer</p>` +
    `<p style="margin:0;color:#475569;">${escapeHtml(payload.customer.name)}<br/>${escapeHtml(
      payload.customer.email,
    )}<br/>${escapeHtml(payload.customer.phone)}</p>` +
    `<p style="margin:12px 0 4px;font-weight:600;">Shipping</p>` +
    `<p style="margin:0;color:#475569;">${escapeHtml(payload.shipping.address)}<br/>${escapeHtml(
      payload.shipping.city,
    )}</p>` +
    `</div>` +
    `</body>` +
    `</html>`
  );
}

export async function POST(req: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.INVOICE_FROM_EMAIL;
  const ownerEmail = process.env.INVOICE_OWNER_EMAIL;

  if (!apiKey || !from || !ownerEmail) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Email settings missing. Set RESEND_API_KEY, INVOICE_FROM_EMAIL, and INVOICE_OWNER_EMAIL.",
      },
      { status: 500 },
    );
  }

  let parsed: z.infer<typeof payloadSchema>;
  try {
    parsed = payloadSchema.parse(await req.json());
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid invoice payload." }, { status: 400 });
  }

  const recipients = Array.from(
    new Set([parsed.customer.email.trim().toLowerCase(), ownerEmail.trim().toLowerCase()]),
  );

  if (!recipients.length) {
    return NextResponse.json(
      { ok: false, error: "Could not resolve invoice recipients." },
      { status: 400 },
    );
  }

  const subject = `Invoice - Order ${parsed.orderId}`;
  const text = buildInvoiceText(parsed);
  const html = buildInvoiceHtml(parsed);

  let resp: Response;
  try {
    resp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: recipients,
        subject,
        text,
        html,
      }),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown network error";
    return NextResponse.json(
      { ok: false, error: `Resend request failed: ${message}` },
      { status: 502 },
    );
  }

  if (!resp.ok) {
    const body = await resp.text();
    return NextResponse.json(
      { ok: false, error: `Resend API error: ${body}` },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
