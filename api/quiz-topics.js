import { loadQuizPool } from "../lib/quiz-pool.js";

export const config = { maxDuration: 30 };

/*
 * Liefert die Themen, zu denen vorgefertigte Quizaufgaben hinterlegt sind.
 * Die Oberfläche ordnet sie über Jahrgang, Fach, Lernfeld und
 * flashcardTopicId den Themen der Lernkartendatei zu.
 */
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Nur GET ist erlaubt." });
  }

  try {
    const pool = await loadQuizPool();

    const topics = pool.topics.map(topic => ({
      id: topic.id,
      gradeId: topic.gradeId,
      subjectId: topic.subjectId,
      fieldId: topic.fieldId,
      flashcardTopicId: topic.flashcardTopicId || "",
      title: topic.title
    }));

    return res.status(200).json({ topics });
  } catch (error) {
    console.error("Quizthemen:", error?.code || error?.message);

    return res.status(503).json({
      error: "Die vorgefertigten Quizthemen konnten nicht geladen werden."
    });
  }
}
