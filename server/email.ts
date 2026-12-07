import { Resend } from "resend";
import { BRAND_EMAIL_FROM, BRAND_NAME, BRAND_SITE_URL } from "@shared/brand";
import { ENV } from "./_core/env";

function getResend(): Resend | null {
  if (!ENV.resendApiKey) return null;
  return new Resend(ENV.resendApiKey);
}

export async function sendWaitlistConfirmation({
  email,
  walletAddress,
  position,
}: {
  email: string;
  walletAddress: string;
  position: number;
}): Promise<boolean> {
  const resend = getResend();
  if (!resend) {
    console.warn("[Email] RESEND_API_KEY not configured — skipping confirmation email");
    return false;
  }

  try {
    const { error } = await resend.emails.send({
      from: BRAND_EMAIL_FROM,
      to: [email],
      subject: `${BRAND_NAME} is under development — you're on the updates list`,
      html: `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${BRAND_NAME} updates</title>
</head>
<body style="margin:0;padding:0;background-color:#020b18;font-family:'Segoe UI',Arial,sans-serif;color:#e2e8f0;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#020b18;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:linear-gradient(135deg,#071428,#0d1f3c);border-radius:16px;border:1px solid #1e3a5f;overflow:hidden;">
          <tr>
            <td style="padding:40px 40px 24px;text-align:center;">
              <h1 style="margin:0;font-size:28px;font-weight:800;color:#ffffff;letter-spacing:-0.5px;">${BRAND_NAME}</h1>
              <p style="margin:8px 0 0;font-size:14px;color:#a0c4d8;letter-spacing:1px;text-transform:uppercase;">Useful compute, from regular computers</p>
            </td>
          </tr>
          <tr>
            <td style="padding:32px 40px;">
              <h2 style="margin:0 0 16px;font-size:22px;font-weight:700;color:#ffffff;">You're on the updates list</h2>
              <p style="margin:0 0 20px;font-size:16px;line-height:1.6;color:#94a3b8;">
                Thanks for signing up. ${BRAND_NAME} (FLKC) is under development.
                You are signup <strong style="color:#10b981;">#${position}</strong>.
                This list does not reserve tokens and does not put anyone ahead.
              </p>
              <p style="margin:0 0 20px;font-size:16px;line-height:1.6;color:#94a3b8;">
                FLKC is a fair-launch token with zero premine. It is never sold.
                It is only earned for verified useful compute done on regular people's computers.
                Rewards are planned from verified BOINC science credit.
                Previous GreenWaveCoin tokens are being retired.
              </p>
              <p style="margin:0 0 12px;font-size:14px;color:#64748b;">Address stored with this signup:</p>
              <p style="margin:0 0 24px;font-size:13px;color:#94a3b8;font-family:monospace;background:rgba(255,255,255,0.05);padding:10px 14px;border-radius:8px;word-break:break-all;">${walletAddress}</p>
              <p style="margin:0 0 28px;font-size:15px;line-height:1.6;color:#94a3b8;">
                There is no client to download yet. We will write again when there is something real to run.
              </p>
              <table cellpadding="0" cellspacing="0">
                <tr>
                  <td style="background:linear-gradient(135deg,#06b6d4,#10b981);border-radius:10px;">
                    <a href="${BRAND_SITE_URL}" style="display:inline-block;padding:14px 32px;background:linear-gradient(135deg,#06b6d4,#10b981);border-radius:10px;color:#ffffff;font-size:15px;font-weight:700;text-decoration:none;letter-spacing:0.3px;">Read the project note</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 40px;border-top:1px solid #1e3a5f;text-align:center;">
              <p style="margin:0;font-size:12px;color:#475569;">
                You're receiving this because you asked for ${BRAND_NAME} development updates.<br/>
                © 2026 ${BRAND_NAME}. FLKC is not for sale.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
      `.trim(),
    });

    if (error) {
      console.warn("[Email] Resend error:", error);
      return false;
    }

    return true;
  } catch (err) {
    console.warn("[Email] Failed to send confirmation email:", err);
    return false;
  }
}
