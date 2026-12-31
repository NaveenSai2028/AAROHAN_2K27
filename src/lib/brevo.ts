import { EVENTS, FEST_DETAILS } from '@/data/events';
import { Registration } from '@/lib/types';
import { getFestConfig } from '@/lib/configDb';
import {
  getEffectiveFacultyCoordinator,
  mergeEventsWithConfig,
} from '@/lib/festConfigShared';
import {
  EmailScenario,
  RejectionReasonCode,
  REJECTION_REASON_PRESETS,
} from '@/lib/emailPresets';

export type { EmailScenario, RejectionReasonCode };
export { REJECTION_REASON_PRESETS };

export interface BrevoSendResult {
  sent: boolean;
  reason?: string;
  messageId?: string;
}

export interface EmailContextInput {
  scenario: EmailScenario;
  toEmail: string;
  toName: string;
  eventId: string;
  eventName: string;
  passId?: string;
  amount?: number;
  utrNumber?: string;
  phone?: string;
  issueReason?: string;
}

function escapeHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function buildScenarioContent(ctx: EmailContextInput) {
  const festConfig = await getFestConfig();
  const mergedEvents = mergeEventsWithConfig(EVENTS, festConfig);
  const faculty = getEffectiveFacultyCoordinator(festConfig);

  const event = mergedEvents.find((e) => e.id === ctx.eventId);
  const spocs = event?.coordinators || [];
  const spocTextLines =
    spocs.length > 0
      ? spocs.map((c) => `${c.name} — ${c.phone}`).join(' | ')
      : `${faculty.name} — ${faculty.phone}`;

  const spocHtmlList =
    spocs.length > 0
      ? spocs
          .map(
            (c) =>
              `<li style="margin:4px 0;"><strong>${escapeHtml(c.name)}</strong> (${escapeHtml(
                c.role
              )}): <a href="tel:${escapeHtml(c.phone.replace(/\s+/g, ''))}" style="color:#065f46;font-weight:700;text-decoration:none;">${escapeHtml(
                c.phone
              )}</a></li>`
          )
          .join('')
      : `<li style="margin:4px 0;"><strong>${escapeHtml(
          faculty.name
        )}</strong>: ${escapeHtml(faculty.phone)}</li>`;

  const chatPin = ctx.phone ? ctx.phone.replace(/\D/g, '').slice(-6) : '';
  const venue = event?.venue || 'APJ / Vishveshwarya Block, MTIEAT';
  const schedule = event ? `${event.date} • ${event.time}` : FEST_DETAILS.dates;

  let subject = `[AAROHAN-2K27] Registration Update — ${ctx.eventName}`;
  let badgeText = 'REGISTRATION UPDATE';
  let badgeBg = '#065f46';
  let headline = 'Registration Update';
  let leadMessage = '';
  let actionSteps = '';

  switch (ctx.scenario) {
    case 'registered_pending':
      subject = `[AAROHAN-2K27] Registration Received (${ctx.passId || 'E-Pass'}) — ${ctx.eventName}`;
      badgeText = 'REGISTRATION RECORDED • VERIFICATION PENDING';
      badgeBg = '#b45309';
      headline = `Thank you for registering for ${ctx.eventName}!`;
      leadMessage =
        ctx.issueReason ||
        'Your registration details and payment proof have been received by the AAROHAN-2K27 Organizing Committee. Our accounts team is verifying your 12-digit UTR and screenshot; you will receive a final confirmation email shortly.';
      actionSteps =
        'Carry your College ID card on fest day. You can already unlock Official Announcements & your Event Group inside Fest Chat using the last 6 digits of your registered mobile number.';
      break;

    case 'verified':
      subject = `[AAROHAN-2K27] Registration CONFIRMED — ${ctx.eventName} (${ctx.passId || ''})`;
      badgeText = 'PAYMENT VERIFIED • CONFIRMED E-PASS';
      badgeBg = '#047857';
      headline = `Your seat for ${ctx.eventName} is CONFIRMED!`;
      leadMessage =
        ctx.issueReason ||
        'Your UPI payment and 12-digit UTR have been verified by the AAROHAN-2K27 Admin Desk. Your Digital VIP E-Pass is now active for gate check-in.';
      actionSteps =
        'Report by 08:30 AM at APJ Block Auditorium (Central Registration Desk) on 22nd / 23rd January 2027 with your College ID card.';
      break;

    case 'duplicate_upi':
      subject = `[AAROHAN-2K27] Action Needed: Duplicate UPI / UTR Detected — ${ctx.eventName}`;
      badgeText = 'DUPLICATE UPI / UTR DETECTED';
      badgeBg = '#b91c1c';
      headline = 'Duplicate UPI Transaction Reference (UTR)';
      leadMessage =
        ctx.issueReason ||
        `The 12-digit UTR number (${ctx.utrNumber || 'submitted'}) has already been used for another AAROHAN-2K27 registration. One UPI transaction/UTR can only be used once.`;
      actionSteps =
        'If you are registering a new entry or teammate, please complete a fresh UPI payment and submit with the new 12-digit UTR. If you submitted twice by mistake, contact your Event SPOC below immediately with your payment proof.';
      break;

    case 'wrong_screenshot':
      subject = `[AAROHAN-2K27] Payment Verification Issue: Wrong / Unclear Screenshot — ${ctx.eventName}`;
      badgeText = 'SCREENSHOT REJECTED';
      badgeBg = '#c2410c';
      headline = 'Payment Screenshot Needs Attention';
      leadMessage =
        ctx.issueReason ||
        'The uploaded payment photo could not be verified (wrong image attached, cropped details, or unclear transaction confirmation).';
      actionSteps =
        'Please contact your Event SPOC below and share a clear full-screen PhonePe / GPay / Paytm receipt screenshot showing the 12-digit UTR, paid amount, and timestamp so your registration can be reviewed.';
      break;

    case 'invalid_utr':
      subject = `[AAROHAN-2K27] Payment Verification Issue: Invalid 12-Digit UTR — ${ctx.eventName}`;
      badgeText = 'INVALID 12-DIGIT UTR';
      badgeBg = '#c2410c';
      headline = 'Invalid or Mismatched 12-Digit UTR Code';
      leadMessage =
        ctx.issueReason ||
        `The UTR code submitted (${ctx.utrNumber || 'N/A'}) is invalid or does not contain a valid 12-character UPI Reference Number matching your receipt.`;
      actionSteps =
        'Check your UPI app receipt (PhonePe UTR / GPay UPI Transaction ID / Paytm UPI Ref No — 12 digits) and contact your Event SPOC below with your exact Pass ID and screenshot.';
      break;

    case 'incorrect_amount':
      subject = `[AAROHAN-2K27] Payment Verification Issue: Amount Mismatch — ${ctx.eventName}`;
      badgeText = 'AMOUNT MISMATCH';
      badgeBg = '#c2410c';
      headline = 'Payment Amount Does Not Match Event Fee';
      leadMessage =
        ctx.issueReason ||
        'The received payment amount does not match the required per-person registration fee for your team size.';
      actionSteps =
        'Please contact your Event SPOC below to settle the balance difference and verify your pass.';
      break;

    case 'rejected_custom':
      subject = `[AAROHAN-2K27] Registration Payment Update — ${ctx.eventName}`;
      badgeText = 'VERIFICATION REJECTED';
      badgeBg = '#b91c1c';
      headline = `Issue with Your ${ctx.eventName} Registration`;
      leadMessage =
        ctx.issueReason ||
        'Your registration could not be verified due to a payment or detail mismatch.';
      actionSteps =
        'Please reach out to the Event SPOC listed below with your Pass ID and payment receipt for immediate assistance.';
      break;
  }

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:0;background:#edf7ef;font-family:Arial,Helvetica,sans-serif;color:#052e16;">
  <div style="max-width:620px;margin:24px auto;background:#ffffff;border:1px solid #cbe9d0;border-radius:16px;overflow:hidden;box-shadow:0 6px 24px rgba(6,78,59,0.08);">
    <div style="background:linear-gradient(135deg,#064e3b,#15803d);color:#ffffff;padding:24px 28px;">
      <div style="display:inline-block;background:${badgeBg};color:#ffffff;font-size:11px;font-weight:800;letter-spacing:0.06em;padding:5px 11px;border-radius:999px;margin-bottom:10px;">
        ${escapeHtml(badgeText)}
      </div>
      <h1 style="margin:0;font-size:22px;line-height:1.3;">AAROHAN-2K27 • MTIEAT Palamaner</h1>
      <p style="margin:4px 0 0;font-size:12px;color:#d1fae5;">
        Mother Theresa Institute of Engineering and Technology (UGC-Autonomous)
      </p>
    </div>

    <div style="padding:24px 28px;">
      <p style="margin:0 0 12px;font-size:14px;">Hello <strong>${escapeHtml(ctx.toName)}</strong>,</p>
      <h2 style="margin:0 0 10px;font-size:18px;color:#064e3b;">${escapeHtml(headline)}</h2>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#14532d;background:#f4fbf5;border-left:4px solid ${badgeBg};padding:12px 14px;border-radius:8px;">
        ${escapeHtml(leadMessage)}
      </p>

      <table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:13px;background:#f9fdf9;border:1px solid #d6eed9;border-radius:10px;">
        ${
          ctx.passId
            ? `<tr><td style="padding:8px 12px;border-bottom:1px solid #e2f3e5;color:#166534;font-weight:700;">Pass / Reg ID</td><td style="padding:8px 12px;border-bottom:1px solid #e2f3e5;font-family:monospace;font-weight:800;">${escapeHtml(ctx.passId)}</td></tr>`
            : ''
        }
        <tr><td style="padding:8px 12px;border-bottom:1px solid #e2f3e5;color:#166534;font-weight:700;">Event</td><td style="padding:8px 12px;border-bottom:1px solid #e2f3e5;font-weight:700;">${escapeHtml(ctx.eventName)}</td></tr>
        <tr><td style="padding:8px 12px;border-bottom:1px solid #e2f3e5;color:#166534;font-weight:700;">Schedule &amp; Venue</td><td style="padding:8px 12px;border-bottom:1px solid #e2f3e5;">${escapeHtml(schedule)} • ${escapeHtml(venue)}</td></tr>
        ${
          ctx.amount !== undefined
            ? `<tr><td style="padding:8px 12px;border-bottom:1px solid #e2f3e5;color:#166534;font-weight:700;">Entrance Fee</td><td style="padding:8px 12px;border-bottom:1px solid #e2f3e5;font-weight:800;">₹${ctx.amount}/-</td></tr>`
            : ''
        }
        ${
          ctx.utrNumber
            ? `<tr><td style="padding:8px 12px;border-bottom:1px solid #e2f3e5;color:#166534;font-weight:700;">UTR / Reference</td><td style="padding:8px 12px;border-bottom:1px solid #e2f3e5;font-family:monospace;font-weight:700;">${escapeHtml(ctx.utrNumber)}</td></tr>`
            : ''
        }
        ${
          chatPin.length === 6 && (ctx.scenario === 'registered_pending' || ctx.scenario === 'verified')
            ? `<tr><td style="padding:8px 12px;color:#166534;font-weight:700;">Fest Chat Unlock PIN</td><td style="padding:8px 12px;font-family:monospace;font-weight:800;color:#065f46;">${escapeHtml(chatPin)} (Last 6 digits of mobile)</td></tr>`
            : ''
        }
      </table>

      <div style="margin:16px 0;padding:12px 14px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;font-size:13px;line-height:1.5;">
        <strong style="display:block;margin-bottom:4px;color:#065f46;">Next Step:</strong>
        <span>${escapeHtml(actionSteps)}</span>
      </div>

      <div style="margin:18px 0 4px;padding:14px;background:#ffffff;border:1px solid #cbe9d0;border-radius:10px;font-size:13px;">
        <strong style="color:#064e3b;display:block;margin-bottom:6px;">
          Need Help? Contact Your ${escapeHtml(ctx.eventName)} Event SPOC:
        </strong>
        <ul style="margin:0;padding-left:18px;color:#064e3b;">
          ${spocHtmlList}
        </ul>
        <p style="margin:8px 0 0;font-size:12px;color:#166534;">
          ${escapeHtml(faculty.role)}: ${escapeHtml(faculty.name)} (${escapeHtml(
    faculty.phone
  )}) • Email: ${escapeHtml(FEST_DETAILS.email)}
        </p>
      </div>
    </div>

    <div style="padding:14px 28px;background:#f4fbf5;border-top:1px solid #d6eed9;font-size:11px;color:#166534;text-align:center;">
      AAROHAN-2K27 • 22nd &amp; 23rd January, 2027 • Mother Theresa Institute of Engineering and Technology, Palamaner
    </div>
  </div>
</body>
</html>`;

  const text =
    `AAROHAN-2K27 (MTIEAT Palamaner)\n` +
    `${badgeText}\n\n` +
    `Hello ${ctx.toName},\n` +
    `${headline}\n` +
    `${leadMessage}\n\n` +
    `Event: ${ctx.eventName}\n` +
    (ctx.passId ? `Pass ID: ${ctx.passId}\n` : '') +
    (ctx.utrNumber ? `UTR: ${ctx.utrNumber}\n` : '') +
    `Next Step: ${actionSteps}\n\n` +
    `${ctx.eventName} Event SPOC Contact(s): ${spocTextLines}\n` +
    `${faculty.role}: ${faculty.name} (${faculty.phone})\n`;

  return { subject, html, text };
}

export async function sendRegistrationEmail(ctx: EmailContextInput): Promise<BrevoSendResult> {
  const apiKey = (process.env.BREVO_API_KEY || '').trim();
  const senderEmail = (process.env.BREVO_SENDER_EMAIL || '').trim();
  const senderName = (process.env.BREVO_SENDER_NAME || 'AAROHAN-2K27 MTIEAT').trim();

  if (!ctx.toEmail || !ctx.toEmail.includes('@')) {
    return { sent: false, reason: 'INVALID_RECIPIENT_EMAIL' };
  }

  if (!apiKey || !senderEmail) {
    console.info(`[Brevo] Email (${ctx.scenario}) skipped — BREVO_API_KEY or BREVO_SENDER_EMAIL not set.`);
    return { sent: false, reason: 'BREVO_NOT_CONFIGURED' };
  }

  const { subject, html, text } = await buildScenarioContent(ctx);

  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: ctx.toEmail, name: ctx.toName || ctx.toEmail }],
        replyTo: { email: senderEmail, name: senderName },
        subject,
        htmlContent: html,
        textContent: text,
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error('Brevo API error:', response.status, data);
      return {
        sent: false,
        reason: data?.message || `BREVO_HTTP_${response.status}`,
      };
    }

    return {
      sent: true,
      messageId: data?.messageId,
    };
  } catch (err) {
    console.error('Brevo request failed:', err);
    return {
      sent: false,
      reason: err instanceof Error ? err.message : 'BREVO_NETWORK_ERROR',
    };
  }
}

export async function sendRegistrationEmailForRecord(
  registration: Registration,
  scenario: EmailScenario,
  issueReason?: string
): Promise<BrevoSendResult> {
  return sendRegistrationEmail({
    scenario,
    toEmail: registration.email,
    toName: registration.name,
    eventId: registration.eventId,
    eventName: registration.eventName,
    passId: registration.id,
    amount: registration.amount,
    utrNumber: registration.utrNumber,
    phone: registration.phone,
    issueReason,
  });
}
