import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { topicUnitLabel } from "../lib/material-units.js";

import {
  createCustomFlashcards,
  LearningError
} from "../lib/learning-materials.js";


const filename = fileURLToPath(import.meta.url);
const directory = path.dirname(filename);
const cardsPath = path.join(directory, "..", "public", "flashcards.json");


let cache = null;
let cacheTime = 0;
const CACHE_MS = 60 * 1000;


export const config = { maxDuration: 120 };


function normalize(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}


async function loadCards() {
  if (cache && Date.now() - cacheTime < CACHE_MS) {
    return cache;
  }


  const raw = await readFile(cardsPath, "utf8");
  const data = JSON.parse(raw);


  if (data.schemaVersion !== 1) {
    throw new Error("Ungültige Lernkartendatei.");
  }


  cache = data;
  cacheTime = Date.now();
  return cache;
}


function sourceLabel(grade, subject, field, topic, index) {
  return topicUnitLabel({
    gradeId: grade.id,
    subjectId: subject.id,
    subjectName: subject.name,
    fieldId: field.id,
    fieldName: field.name,
    title: topic.title,
    order: index + 1
  });
}


/*
 * Sucht das angefragte Thema in der Lernkartendatei.
 *
 * 1. Stimmt die Anfrage genau mit der ID oder dem Titel eines Themas
 *    überein, wird dieses Thema geliefert.
 * 2. Sonst wird das Thema gesucht, dessen Titel am Ende der Anfrage steht
 *    (die Oberfläche sendet "Fach – Thema" bzw. "Lernfeld – Thema").
 *    Passen mehrere Titel, gewinnt der längste. So liefert
 *    "… – Bestands- und Erfolgskonten" das gleichnamige Thema und nicht
 *    mehr nur "Erfolgskonten".
 * 3. Bei gleich langen Titeln (zum Beispiel "Marketing-Mix" in Klasse 10
 *    und 11) gewinnt wie bisher das Thema, das in der Datei zuerst steht.
 *
 * Zusätzlich wird die Quellenangabe (Fach, Jahrgang, Lernfeld, Nummer und
 * Titel der Unterrichtseinheit) geliefert.
 */
function findTopic(data, requestedTopic) {
  const wanted = normalize(requestedTopic);

  if (!wanted) return null;

  let best = null;
  let bestLength = 0;

  for (const grade of data.grades || []) {
    for (const subject of grade.subjects || []) {
      for (const field of subject.fields || []) {
        const topics = field.topics || [];

        for (let index = 0; index < topics.length; index++) {
          const topic = topics[index];
          const topicId = normalize(topic.id);
          const topicTitle = normalize(topic.title);

          if (
            (topicId && wanted === topicId) ||
            (topicTitle && wanted === topicTitle)
          ) {
            return {
              topic,
              label: sourceLabel(grade, subject, field, topic, index)
            };
          }

          if (
            topicTitle &&
            topicTitle.length > bestLength &&
            wanted.endsWith(" " + topicTitle)
          ) {
            best = {
              topic,
              label: sourceLabel(grade, subject, field, topic, index)
            };

            bestLength = topicTitle.length;
          }
        }
      }
    }
  }

  return best;
}


/*
 * Alle vorhandenen Karten in einer flachen Liste für die Suche nach
 * eigenen Themen. Jede Karte kennt ihr Thema und ihre Quellenangabe.
 */
function flattenCards(data) {
  const cards = [];

  for (const grade of data.grades || []) {
    for (const subject of grade.subjects || []) {
      for (const field of subject.fields || []) {
        const topics = field.topics || [];

        for (let index = 0; index < topics.length; index++) {
          const topic = topics[index];
          const label = sourceLabel(grade, subject, field, topic, index);

          for (const card of topic.cards || []) {
            const front = String(card.front || card.question || "").trim();
            const back = String(card.back || card.answer || "").trim();

            if (!front || !back) continue;

            cards.push({
              id: card.id || `${topic.id}-${cards.length + 1}`,
              front,
              back,
              topicId: topic.id,
              topicTitle: topic.title,
              label
            });
          }
        }
      }
    }
  }

  return cards;
}


async function handleCustom(res, topic, data) {
  try {
    const result = await createCustomFlashcards({
      requestedTopic: topic,
      storedCards: flattenCards(data),
      signal: AbortSignal.timeout(100000)
    });

    return res.status(200).json(result);
  } catch (error) {
    const known = error instanceof LearningError;

    console.error(
      "Eigene Lernkarten:",
      known ? error.code : error?.name || "UNEXPECTED_ERROR"
    );

    return res.status(known ? error.status : 500).json({
      error: known
        ? error.message
        : "Die Lernkarten konnten gerade nicht erstellt werden. Bitte später erneut versuchen.",
      code: known ? error.code : "UNEXPECTED_ERROR"
    });
  }
}


export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");


  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Nur POST ist erlaubt." });
  }


  let body;


  try {
    body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  } catch {
    return res.status(400).json({ error: "Ungültige Anfrage." });
  }


  const topic = String(body?.topic || "").trim();


  if (!topic || topic.length > 500) {
    return res.status(400).json({
      error: "Bitte ein Thema mit höchstens 500 Zeichen angeben."
    });
  }


  try {
    const data = await loadCards();


    if (body?.custom === true) {
      return await handleCustom(res, topic, data);
    }


    const match = findTopic(data, topic);
    const found = match?.topic;


    if (!found || !Array.isArray(found.cards) || !found.cards.length) {
      return res.status(422).json({
        error: "Für dieses Thema sind derzeit keine Lernkarten hinterlegt.",
        code: "NO_CARDS_AVAILABLE"
      });
    }


    const sources = match.label
      ? [{ id: 1, kind: "material", label: match.label }]
      : [];


    return res.status(200).json({
      deck: {
        topic: found.title,
        cards: found.cards.map((card, index) => ({
          id: card.id || `card-${index + 1}`,
          question: card.front || card.question || "",
          answer: card.back || card.answer || ""
        }))
      },
      materialContext: {
        basis: "stored_cards",
        materialUsed: true,
        materialState: "sufficient",
        materialUnavailable: false,
        materialErrorCode: null,
        materialSearch: {
          completed: true,
          matchingChunks: found.cards.length,
          candidateCount: found.cards.length,
          relevantCount: found.cards.length,
          initiallySufficient: true,
          reason: "Feste Lernkartenbibliothek"
        },
        materialFiles: [],
        materialReferences: [],
        webSearchUsed: false,
        webSearchPerformed: false,
        webSearchReason: null,
        researchedAt: null,
        currentCheckRequired: false,
        currentCheckPerformed: false,
        sourceUsage: {
          materialBasedTasks: found.cards.length,
          webBasedTasks: 0
        },
        message: "Alle hinterlegten Lernkarten zu diesem Thema wurden geladen. Keine Internetrecherche.",
        sources
      },
      sources
    });
  } catch (error) {
    console.error("Lernkarten konnten nicht geladen werden:", error);
    return res.status(503).json({
      error: "Die Lernkarten konnten gerade nicht geladen werden. Bitte später erneut versuchen."
    });
  }
}
