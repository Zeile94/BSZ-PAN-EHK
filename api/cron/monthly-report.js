import { Resend } from "resend";

import {
  createRedis,
  isLastDayOfMonth,
  monthLabel,
  parseUsageField,
  usageMonthKey,
  usageStorageKey
} from "../../lib/usage.js";

import {
  buildReportHtml,
  buildReportText,
  escapeHtml
} from "../../lib/usage-report.js";

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const REPORT_EMAIL =
  process.env.REPORT_EMAIL ||
  "h.zeilberger@bszpfarrkirchen.de";
const RESEND_FROM =
  process.env.RESEND_FROM ||
  "Chatbot Einzelhandel <onboarding@resend.dev>";
const CRON_SECRET = process.env.CRON_SECRET;

const SENT_TTL_SECONDS = 90 * 24 * 60 * 60;

export const config = { maxDuration: 60 };

/*
 * Monatliche Nutzungsstatistik per E-Mail (pro Netzwerk-Benutzername,
 * ohne Lehrkräfte).
 *
 * Vercel ruft diese Funktion an den Tagen 28 bis 31 abends auf
 * (siehe vercel.json). Versendet wird nur am letzten Tag des Monats
 * (Berliner Zeit), und nur einmal pro Monat.
 *
 * Manuelle Aufrufe (mit ?secret=… oder Authorization: Bearer …):
 *   ?preview=1            Vorschau für den laufenden Monat, nichts wird
 *                         als versendet markiert
 *   ?month=2026-11        Bericht für diesen Monat erneut senden
 *   ?preview=1&dry=1      Nur prüfen und anzeigen, nichts senden
 *   ?check=1              Einstellungen prüfen (ohne Geheimnisse zu zeigen)
 *
 * Bei manuellen Aufrufen enthält eine Fehlerantwort die genaue Ursache.
 */
export default async function handler(req, res) {
  let showDetails = false;

  try {
    const providedSecret =
      req.query.secret ||
      String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");

    if (!CRON_SECRET || providedSecret !== CRON_SECRET) {
      return res.status(401).json({
        success: false,
        error: "Nicht autorisiert.",
        hint: !CRON_SECRET
          ? "CRON_SECRET ist in Vercel nicht gesetzt (oder noch nicht deployt)."
          : "Das übergebene Geheimnis stimmt nicht mit CRON_SECRET überein. " +
            "Wurde nach der Änderung neu deployt?"
      });
    }

    const preview = req.query.preview === "1";
    const dry = req.query.dry === "1";

    const requestedMonth = /^\d{4}-(0[1-9]|1[0-2])$/.test(
      String(req.query.month || "")
    )
      ? String(req.query.month)
      : "";

    const manual =
      preview || Boolean(requestedMonth) || req.query.check === "1";

    showDetails = manual;

    if (req.query.check === "1") {
      return res.status(200).json({
        success: true,
        check: true,
        resendApiKeyGesetzt: Boolean(RESEND_API_KEY),
        resendApiKeyBeginntMitRe: String(RESEND_API_KEY || "").startsWith("re_"),
        cronSecretGleichResendKey:
          Boolean(RESEND_API_KEY) && CRON_SECRET === RESEND_API_KEY,
        empfaenger: REPORT_EMAIL,
        absender: RESEND_FROM,
        redisUrlGesetzt: Boolean(
          process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL
        ),
        redisTokenGesetzt: Boolean(
          process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN
        )
      });
    }

    const redis = createRedis();
    const now = new Date();

    if (!manual && !isLastDayOfMonth(now)) {
      return res.status(200).json({
        success: true,
        skipped: true,
        message: "Heute ist nicht der letzte Tag des Monats."
      });
    }

    const monthKey = requestedMonth || usageMonthKey(now);
    const label = monthLabel(monthKey);

    const sentKey = `chatbot:usage-report-sent:${monthKey}`;
    let claimed = false;

    if (!manual) {
      const claim = await redis.set(sentKey, now.toISOString(), {
        nx: true,
        ex: SENT_TTL_SECONDS
      });

      if (claim !== "OK") {
        return res.status(200).json({
          success: true,
          skipped: true,
          message: `Der Bericht für ${label} wurde bereits versendet.`
        });
      }

      claimed = true;
    }

    try {
      const stored = await redis.hgetall(usageStorageKey(monthKey));

      const records = Object.entries(stored || {})
        .map(([field, value]) => parseUsageField(field, value))
        .filter(Boolean);

      const options = { preview };

      const html = records.length
        ? buildReportHtml(records, label, options)
        : `
          <h2>Nutzungsstatistik CWE-Chatbot</h2>
          <p>Für <strong>${escapeHtml(label)}</strong> liegen keine
          erfassten Chatnachrichten vor.</p>
        `;

      const text = records.length
        ? buildReportText(records, label, options)
        : `Für ${label} liegen keine erfassten Chatnachrichten vor.`;

      if (dry) {
        return res.status(200).json({
          success: true,
          dry: true,
          month: monthKey,
          records: records.length,
          text
        });
      }

      if (!RESEND_API_KEY) {
        throw new Error("RESEND_API_KEY fehlt.");
      }

      const resend = new Resend(RESEND_API_KEY);

      const result = await resend.emails.send({
        from: RESEND_FROM,
        to: [REPORT_EMAIL],
        subject: `Nutzungsstatistik ${label}`,
        html,
        text
      });

      if (result.error) {
        throw new Error(
          "Resend: " +
            [result.error.name, result.error.message]
              .filter(Boolean)
              .join(" – ")
        );
      }

      return res.status(200).json({
        success: true,
        message: `Nutzungsstatistik für ${label} wurde versendet.`,
        recipients: [REPORT_EMAIL],
        records: records.length,
        resendId: result.data?.id || null
      });
    } catch (error) {
      if (claimed) await redis.del(sentKey).catch(() => {});

      throw error;
    }
  } catch (error) {
    console.error("Fehler im monatlichen Report:", error.message);

    return res.status(500).json({
      success: false,
      error: "Die monatliche Auswertung konnte nicht erstellt werden.",
      ...(showDetails ? { ursache: error.message } : {})
    });
  }
}
