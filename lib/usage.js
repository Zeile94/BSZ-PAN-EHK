import { Redis } from "@upstash/redis";

/*
 * Gemeinsame Hilfen für die Nutzungsstatistik (Chat und Monatsbericht).
 *
 * Gezählt wird pro Monat in einem Redis-Hash:
 *   Schlüssel:  chatbot:usage:JJJJ-MM            (Monat nach Berliner Zeit)
 *   Feld:       Netzwerk-Benutzername||Bot       (zum Beispiel eg26-123||tina)
 *   Wert:       Anzahl der Nachrichten
 *
 * Lehrkräfte werden nicht gezählt. Ältere Einträge mit Klasse und Namen
 * (vier Teile) werden beim Lesen ohne Namen als "ohne Benutzername"
 * zusammengefasst; Einträge der Lehrkräfte-Bots werden verworfen.
 */

export const USAGE_TTL_SECONDS = 120 * 24 * 60 * 60;
export const NETWORK_USER_PATTERN = /^eg\d{2}-\d{3}$/;
export const UNKNOWN_USER = "ohne Benutzername";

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


export function normalizeNetworkUser(value) {
  const text = String(value || "").trim().toLowerCase();

  return NETWORK_USER_PATTERN.test(text) ? text : "";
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


export function usageField({ person, networkUser }) {
  const bot = String(person || "unbekannt")
    .replace(/[|\r\n]+/g, " ")
    .trim()
    .toLowerCase()
    .slice(0, 40) || "unbekannt";

  return `${normalizeNetworkUser(networkUser) || UNKNOWN_USER}||${bot}`;
}


/*
 * Liest ein Feld des Hashs. Gibt null zurück, wenn der Eintrag nicht
 * ausgewertet werden soll (Lehrkräfte).
 */
export function parseUsageField(field, value) {
  const parts = String(field).split("||");
  const messages = Number(value) || 0;

  if (parts.length >= 4) {
    // Altes Format: Klasse||Nachname||Vorname||Bot
    const person = (parts[3] || "unbekannt").toLowerCase();

    if (person === "frank" || parts[0] === "Lehrkräfte") return null;

    return { networkUser: UNKNOWN_USER, person, messages };
  }

  const person = (parts[1] || "unbekannt").toLowerCase();

  if (person === "frank") return null;

  return {
    networkUser: parts[0] || UNKNOWN_USER,
    person,
    messages
  };
}


export async function recordUsage(redis, info, date = new Date()) {
  const key = usageStorageKey(usageMonthKey(date));

  await redis.hincrby(key, usageField(info), 1);
  await redis.expire(key, USAGE_TTL_SECONDS);
}
