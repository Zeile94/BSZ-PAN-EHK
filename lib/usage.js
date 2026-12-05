import { Redis } from "@upstash/redis";

/*
 * Gemeinsame Hilfen für die Nutzungsstatistik (Chat und Monatsbericht).
 *
 * Gezählt wird pro Monat in einem Redis-Hash:
 *   Schlüssel:  chatbot:usage:JJJJ-MM            (Monat nach Berliner Zeit)
 *   Feld:       Klasse||Nachname||Vorname||Bot
 *   Wert:       Anzahl der Nachrichten
 */

export const USAGE_TTL_SECONDS = 120 * 24 * 60 * 60;
export const TEACHER_GROUP = "Lehrkräfte";
export const NO_CLASS_GROUP = "Ohne Klasse";

const TIME_ZONE = "Europe/Berlin";


export function createRedis() {
  return new Redis({
    url:
      process.env.UPSTASH_REDIS_REST_URL ||
      process.env.KV_REST_API_URL,
    token:
      process.env.UPSTASH_REDIS_REST_TOKEN ||
      process.env.KV_REST_API_TOKEN
  });
}


export function berlinParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);

  const pick = type => parts.find(part => part.type === type)?.value;

  return {
    year: pick("year"),
    month: pick("month"),
    day: Number(pick("day"))
  };
}


export function usageMonthKey(date = new Date()) {
  const { year, month } = berlinParts(date);

  return `${year}-${month}`;
}


export function usageStorageKey(monthKey) {
  return `chatbot:usage:${monthKey}`;
}


// Wahr, wenn nach Berliner Zeit morgen der Erste eines Monats ist.
export function isLastDayOfMonth(date = new Date()) {
  const tomorrow = new Date(date.getTime() + 24 * 60 * 60 * 1000);

  return berlinParts(tomorrow).day === 1;
}


export function monthLabel(monthKey) {
  const [year, month] = String(monthKey).split("-").map(Number);

  return new Intl.DateTimeFormat("de-DE", {
    timeZone: "UTC",
    month: "long",
    year: "numeric"
  }).format(new Date(Date.UTC(year, month - 1, 15)));
}


function cleanPart(value, fallback) {
  const text = String(value || "")
    .replace(/\|\|/g, " ")
    .replace(/[\r\n]+/g, " ")
    .trim()
    .slice(0, 100);

  return text || fallback;
}


export function usageField({
  person,
  firstName,
  lastName,
  studentClass
}) {
  const bot = cleanPart(person, "unbekannt").toLowerCase();

  // Frank ist der Bot für Lehrkräfte.
  const group =
    bot === "frank"
      ? TEACHER_GROUP
      : cleanPart(studentClass, NO_CLASS_GROUP);

  return [
    group,
    cleanPart(lastName, "Unbekannt"),
    cleanPart(firstName, ""),
    bot
  ].join("||");
}


export function parseUsageField(field, value) {
  const [studentClass, lastName, firstName, person] =
    String(field).split("||");

  return {
    studentClass: studentClass || NO_CLASS_GROUP,
    lastName: lastName || "Unbekannt",
    firstName: firstName || "",
    person: (person || "unbekannt").toLowerCase(),
    messages: Number(value) || 0
  };
}


export async function recordUsage(redis, info, date = new Date()) {
  const key = usageStorageKey(usageMonthKey(date));

  await redis.hincrby(key, usageField(info), 1);
  await redis.expire(key, USAGE_TTL_SECONDS);
}
