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
  "CWE Chatbot <onboarding@resend.dev>";
const CRON_SECRET = process.env.CRON_SECRET;

const SENT_TTL_SECONDS = 90 * 24 * 60 * 60;

export const config = { maxDuration: 60 };

/*
 * Monatliche Nutzungsstatistik per E-Mail.
 *
 * Vercel ruft diese Funktion an den Tagen 28 bis 31 abends auf
 * (siehe vercel.json). Versendet wird nur am letzten Tag des Monats
 * (Berliner Zeit), und nur einmal pro Monat.
 *
 * Manuelle Aufrufe (mit ?secret=… oder Authorization: Bearer …):
 *   ?preview=1            Vorschau für den laufenden Monat, nichts wird
 *                         als versendet markiert
 *   ?month=2026-11        Bericht für diesen Monat erneut senden
 *   ?month=2026-11&dry=1  Nur anzeigen, nicht senden
 */
export default async function handler(req, res) {
  try {
    const providedSecret =
      req.query.secret ||
      String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");

    if (!CRON_SECRET || providedSecret !== CRON_SECRET) {
      return res.status(401).json({
        success: false,
        error: "Nicht autorisiert."
      });
    }

    const redis = createRedis();
    const now = new Date();

    const preview = req.query.preview === "1";
    const dry = req.query.dry === "1";

    const requestedMonth = /^\d{4}-(0[1-9]|1[0-2])$/.test(
      String(req.query.month || "")
    )
      ? String(req.query.month)
      : "";

    const manual = preview || Boolean(requestedMonth);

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

      const records = Object.entries(stored || {}).map(
        ([field, value]) => parseUsageField(field, value)
      );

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
        subject:
          `CWE-Chatbot: Nutzungsstatistik ${label}` +
          (preview ? " (Vorschau)" : ""),
        html,
        text
      });

      if (result.error) {
        throw new Error(
          "Resend: " + (result.error.message || "Versand fehlgeschlagen.")
        );
      }

      return res.status(200).json({
        success: true,
        message: `Nutzungsstatistik für ${label} wurde versendet.`,
        recipients: [REPORT_EMAIL],
        records: records.length
      });
    } catch (error) {
      if (claimed) await redis.del(sentKey).catch(() => {});

      throw error;
    }
  } catch (error) {
    console.error("Fehler im monatlichen Report:", error.message);

    return res.status(500).json({
      success: false,
      error: "Die monatliche Auswertung konnte nicht erstellt werden."
    });
  }
}
