import { isSiteLocale } from "@/lib/i18n/config";
import { storefrontText } from "@/lib/i18n/storefrontText";
import { getUnsubscribePath } from "@/lib/i18n/routing";
import configPromise from "@payload-config";
import { getPayload } from "payload";
import { NextRequest, NextResponse } from "next/server";
import { serverEnv } from "@/lib/config/env";
import { escapeHtml } from "@/lib/security/html";
import {
  consumeRateLimit,
  getClientIp,
  isHoneypotFilled,
  isValidEmail,
  normalizeText,
  rateLimitResponse,
} from "@/lib/security/publicRequest";
import { createUnsubscribeToken } from "@/lib/security/unsubscribeToken";

type UnsubscribeRequestBody = {
  locale?: unknown;
  email?: unknown;
  website?: unknown;
};

const GENERIC_MESSAGE =
  "Adres abonelik listemizde bulunuyorsa doğrulama bağlantısı e-posta adresinize gönderildi.";

export async function POST(request: NextRequest) {
  const ipAddress = getClientIp(request.headers);
  const ipLimit = consumeRateLimit({
    bucket: "public-unsubscribe-request-ip",
    identity: ipAddress,
    limit: 5,
    windowMs: 60 * 60 * 1000,
  });

  if (!ipLimit.allowed) {
    return rateLimitResponse(ipLimit.retryAfterSeconds);
  }

  let body: UnsubscribeRequestBody;

  try {
    body = (await request.json()) as UnsubscribeRequestBody;
  } catch {
    return NextResponse.json(
      { success: false, message: "Geçersiz istek." },
      { status: 400 },
    );
  }

  const locale = typeof body.locale === "string" && isSiteLocale(body.locale) ? body.locale : "tr";
  const genericMessage = storefrontText(locale, GENERIC_MESSAGE, "If the address is subscribed, a confirmation link has been sent to it.");

  if (isHoneypotFilled(body.website)) {
    return NextResponse.json(
      { success: true, message: genericMessage },
      { status: 202 },
    );
  }

  const email = normalizeText(body.email, 254).toLowerCase();

  if (!isValidEmail(email)) {
    return NextResponse.json(
      { success: false, message: storefrontText(locale, "Geçerli bir e-posta adresi girin.", "Enter a valid email address.") },
      { status: 400 },
    );
  }

  const emailLimit = consumeRateLimit({
    bucket: "public-unsubscribe-request-email",
    identity: email,
    limit: 3,
    windowMs: 24 * 60 * 60 * 1000,
  });

  if (!emailLimit.allowed) {
    return rateLimitResponse(emailLimit.retryAfterSeconds);
  }

  const payload = await getPayload({ config: configPromise });

  try {
    const result = await payload.find({
      collection: "subscribers",
      overrideAccess: true,
      limit: 1,
      where: {
        email: { equals: email },
      },
    });
    const subscriber = result.docs[0];

    if (subscriber?.status === "active") {
      const token = createUnsubscribeToken({
        subscriberId: String(subscriber.id),
        email,
      });
      const confirmationURL = new URL(
        getUnsubscribePath(locale),
        serverEnv.publicSiteUrl,
      );
      confirmationURL.searchParams.set("token", token);
      const safeURL = escapeHtml(confirmationURL.toString());

      await payload.sendEmail({
        to: email,
        subject: storefrontText(locale, "Ertıp Medikal e-bülten aboneliği iptal onayı", "Confirm your Ertıp Medikal newsletter cancellation"),
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;line-height:1.6;color:#172033;">
            <h2 style="margin:0 0 16px;">${storefrontText(locale, "Abonelikten ayrılma isteği", "Unsubscribe request")}</h2>
            <p>${storefrontText(locale, "Ertıp Medikal e-bülten aboneliğinizi iptal etmek için aşağıdaki bağlantıyı kullanın.", "Use the link below to unsubscribe from the Ertıp Medikal newsletter.")}</p>
            <p style="margin:28px 0;">
              <a href="${safeURL}" style="display:inline-block;padding:12px 20px;border-radius:10px;background:#b42318;color:#ffffff;text-decoration:none;font-weight:700;">${storefrontText(locale, "Aboneliği İptal Et", "Unsubscribe")}</a>
            </p>
            <p style="font-size:13px;color:#667085;">${storefrontText(locale, "Bu bağlantı 48 saat geçerlidir. Bu isteği siz yapmadıysanız e-postayı yok sayabilirsiniz.", "This link is valid for 48 hours. If you did not make this request, you can ignore this email.")}</p>
          </div>
        `,
      });
    }
  } catch (error) {
    payload.logger.error({ err: error }, "Unsubscribe confirmation request failed");
  }

  return NextResponse.json(
    { success: true, message: genericMessage },
    {
      status: 202,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
