import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { topicNumberedTitle } from "../lib/material-units.js";


const filename = fileURLToPath(import.meta.url);
const directory = path.dirname(filename);
const cardsPath = path.join(directory, "..", "public", "flashcards.json");

export const config = { maxDuration: 30 };


/*
 * Liefert für jedes Thema der Lernkartendatei den nummerierten Titel für die
 * Themenauswahl, zum Beispiel "04_Inventar". Schlüssel:
 * Jahrgang|Fach|Bereich|Thema (jeweils die IDs aus flashcards.json).
 */
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Nur GET ist erlaubt." });
  }

  try {
    const data = JSON.parse(await readFile(cardsPath, "utf8"));

    if (data.schemaVersion !== 1) {
      throw new Error("Ungültige Lernkartendatei.");
    }

    const labels = {};

    for (const grade of data.grades || []) {
      for (const subject of grade.subjects || []) {
        for (const field of subject.fields || []) {
          const topics = field.topics || [];

          for (let index = 0; index < topics.length; index++) {
            const topic = topics[index];

            labels[
              [grade.id, subject.id, field.id, topic.id].join("|")
            ] = topicNumberedTitle({
              gradeId: grade.id,
              subjectId: subject.id,
              subjectName: subject.name,
              fieldId: field.id,
              fieldName: field.name,
              title: topic.title,
              order: index + 1
            });
          }
        }
      }
    }

    return res.status(200).json({ labels });
  } catch (error) {
    console.error("Themenbezeichnungen:", error?.message);

    return res.status(503).json({
      error: "Die Themenbezeichnungen konnten nicht geladen werden."
    });
  }
}
