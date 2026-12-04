/*
 * Quellenangaben für Unterrichtsmaterialien.
 *
 * Format: Fachkürzel + Jahrgangsstufe [-LF + Lernfeld] - Nummer _ Titel
 * Beispiele: KSK11-LF08-02_Belege, ENG12-02_Tasks in the Retail Sector
 *
 * Dieses Modul wird vom Chat (server.js), vom Quiz (lib/learning-materials.js,
 * lib/quiz-pool.js) und von den Lernkarten (api/flashcards.js) gemeinsam genutzt.
 */

// Die Position in der Liste entspricht der Nummer der Unterrichtseinheit.
export const UNIT_CATALOG = [
  {
    fach: "EHP", jg: 10, lf: 1,
    units: [
      "Bedürfnisse", "Bedürfnisse, Bedarf, Nachfrage", "Güter",
      "Ökonomisches Prinzip", "Wirtschaftssektoren", "Produktionsfaktoren",
      "Wirtschaftskreislauf", "Unternehmensziele",
      "Stellung und Aufgaben des Einzelhandels", "Sortiment",
      "Verkaufsformen", "Betriebsformen", "Arbeitsteilung",
      "Organisation des Unternehmens"
    ]
  },
  {
    fach: "EHP", jg: 10, lf: 5,
    units: [
      "Marketing-Mix", "Ziele und Objekte der Absatzwerbung",
      "Psychologie von Werbung", "Rechtliche Rahmenbedingungen",
      "Werbearten", "Werbemittel und Werbeträger", "Werbeplan",
      "Verkaufsförderung", "Warenzustellung", "Verpackung",
      "Werbeerfolgskontrolle"
    ]
  },
  {
    fach: "EHP", jg: 10, lf: 6,
    units: [
      "Preisbildung", "Beschaffung", "Bezugsquellen", "Anfrage",
      "Angebot", "Angebotsinhalte", "Bezugskalkulation",
      "Angebotsvergleich", "Bestellung", "Kaufvertragsarten",
      "Kooperationen im Einzelhandel"
    ]
  },
  {
    fach: "EHP", jg: 10, lf: 7,
    units: [
      "Bestandskontrolle im Lager", "Lagerkennzahlen",
      "Wareneingang prüfen", "Mängelarten",
      "Rechte des Käufers bei Schlechtleistung",
      "Verjährung bei Schlechtleistung", "Lieferungsverzug",
      "Arten, Aufgaben und Kosten des Lagers",
      "Arbeitsabläufe, Sicherheit und Umweltschutz im Lager"
    ]
  },
  {
    fach: "KSK", jg: 11, lf: 8,
    units: [
      "Geschäftsprozesse", "Belege", "Inventur", "Inventar", "Bilanz",
      "Bilanzveränderungen", "Bestandskonten", "Erfolgskonten"
    ]
  },
  {
    fach: "EHP", jg: 11, lf: 12,
    units: [
      "Aufgaben des Marketings", "Marktforschung", "Analyse der Kunden",
      "Analyse der Konkurrenz", "Analyse der Konjunktur", "Marketingziele",
      "Marketingstrategien", "Marketing-Mix", "Preisdifferenzierung",
      "Preisstrategien", "Produktgestaltung", "Kommunikationspolitik"
    ]
  },
  {
    fach: "KSK", jg: 12, lf: 11,
    units: [
      "Bestands- und Erfolgskonten", "Kalkulation und GuV", "Warenkonten",
      "Umsatz- und Vorsteuer", "Abschreibungen",
      "Kosten- und Leistungsrechnung", "Deckungsbeitragsrechnung",
      "Wirtschaftliche Kennziffern"
    ]
  },
  {
    fach: "REL", jg: 10, lf: null,
    units: [
      "Wozu Religionsunterricht?", "Menschliche Identität",
      "Selbst- und Fremdwahrnehmung", "Temperamente",
      "Angst als Lebensgefühl", "Vorbilder", "Lebensentwürfe",
      "Bryon Widner", "Christlich-biblisches Menschenbild", "Mobbing",
      "Bibel", "Gottesbild", "Zehn Gebote", "Blindenheilung", "Rituale",
      "Sakramente", "Salbung"
    ]
  },
  {
    fach: "REL", jg: 11, lf: null,
    units: [
      "Frage nach Gott", "Theodizee-Problem", "Umgang mit dem Tod",
      "Gewissen", "Gewissensbildung", "Stufen der moralischen Entwicklung",
      "Pränataldiagnostik", "Genschere", "Abtreibung",
      "Formen der Sterbehilfe", "Passive Sterbehilfe", "Organspende",
      "Jesus"
    ]
  },
  {
    fach: "PUG", jg: 12, lf: null,
    units: [
      "Bedürfnis, Bedarf und Nachfrage", "Güterarten", "Vertragsarten",
      "Verbraucherschutz", "Unternehmensziele", "Wirtschaftsordnungen",
      "Konjunktur", "Volkswirtschaftliche Gesamtrechnung"
    ]
  }
];

const SUBJECT_CODES = {
  ksk: "KSK",
  ehp: "EHP",
  kov: "KOV",
  rel: "REL",
  religion: "REL",
  pug: "PUG",
  politik: "PUG",
  bsd: "BSD",
  deutsch: "BSD",
  berufssprache: "BSD",
  eng: "ENG",
  englisch: "ENG",
  eth: "ETH",
  ethik: "ETH"
};

// Kopfzeile einer Unterrichtseinheit im Material, zum Beispiel
// "12-LF11_Geschäftsprozesse erfolgsorientiert steuern" + Zeilenumbruch
// + "02_Kalkulation und GuV".
const UNIT_MARKER_PATTERN =
  /(?:^|\n)[ \t]*(\d{1,2})-LF(\d{1,2})_([^\n]{2,150})\n[ \t]*(\d{1,2})_([^\n]{2,150})/g;

// Zeile "NN_Titel" allein; zählt nur, wenn Nummer und Titel zur
// Unterrichtseinheit im Katalog passen.
const UNIT_LINE_PATTERN =
  /(?:^|\n)[ \t]*(\d{1,2})_([^\n]{2,150})/g;


export function cleanLabelText(value) {
  return String(value || "")
    .normalize("NFC")
    .replace(/\s+/g, " ")
    .trim();
}


function comparableTitle(value) {
  return cleanLabelText(value)
    .toLocaleLowerCase("de-DE")
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}


function padNumber(value) {
  return String(value).padStart(2, "0");
}


export function parseMaterialFile(file) {
  const name = String(file || "").split("/").pop() || "";

  const match = /^(\d{1,2})-([A-Za-z]{2,4})_(.+?)\.txt$/i.exec(
    name.normalize("NFC")
  );

  const fallbackTitle = cleanLabelText(
    name.replace(/\.txt$/i, "").replace(/^\d{1,2}-/, "")
  );

  if (!match) {
    return {
      fach: null,
      lf: null,
      lfTitle: "",
      fallbackLabel: fallbackTitle || "Unterrichtsmaterial"
    };
  }

  const fach = match[2].toUpperCase();
  const lf = Number(match[1]);

  const lfTitle = cleanLabelText(
    match[3].replace(/,?\s*Teil\s*\d+\s*$/i, "")
  );

  return {
    fach,
    lf,
    lfTitle,
    fallbackLabel: `${fach}-LF${padNumber(lf)}_${lfTitle}`
  };
}


export function unitLabel({ fach, jg, lf, nr, title }) {
  const entry = UNIT_CATALOG.find(item =>
    item.fach === fach &&
    item.lf === (lf || null) &&
    (!jg || item.jg === jg)
  );

  const text = cleanLabelText(
    (nr && entry?.units[nr - 1]) || title
  );

  return (
    `${fach}${jg || entry?.jg || ""}` +
    (lf ? `-LF${padNumber(lf)}` : "") +
    (nr ? `-${padNumber(nr)}` : "") +
    (text ? `_${text}` : "")
  );
}


function findUnitMarkers(text, entry) {
  const found = [];

  for (const match of text.matchAll(UNIT_MARKER_PATTERN)) {
    found.push({
      index: match.index,
      jg: Number(match[1]),
      lf: Number(match[2]),
      nr: Number(match[4]),
      title: match[5]
    });
  }

  if (entry) {
    const titles = entry.units.map(comparableTitle);

    for (const match of text.matchAll(UNIT_LINE_PATTERN)) {
      const nr = Number(match[1]);
      const title = comparableTitle(match[2]);

      if (
        nr < 1 ||
        nr > titles.length ||
        !title ||
        !(title === titles[nr - 1] || title.startsWith(titles[nr - 1] + " "))
      ) {
        continue;
      }

      if (
        found.some(
          item => item.nr === nr && Math.abs(item.index - match.index) < 400
        )
      ) {
        continue;
      }

      found.push({
        index: match.index,
        jg: entry.jg,
        lf: entry.lf,
        nr,
        title: entry.units[nr - 1]
      });
    }
  }

  return found.sort((a, b) => a.index - b.index);
}


/*
 * Setzt bei jedem Abschnitt (chunk.file oder chunk.path, chunk.section,
 * chunk.text) das Feld unitLabel, zum Beispiel "KSK12-LF11-02_Kalkulation und GuV".
 */
export function assignMaterialUnits(chunks) {
  const byFile = new Map();

  for (const chunk of chunks) {
    const file = chunk.file ?? chunk.path;

    if (!byFile.has(file)) byFile.set(file, []);

    byFile.get(file).push(chunk);
  }

  for (const [file, list] of byFile) {
    list.sort((a, b) => (a.section || 0) - (b.section || 0));

    const info = parseMaterialFile(file);

    const entry = info.fach
      ? UNIT_CATALOG.find(
          item => item.fach === info.fach && item.lf === info.lf
        )
      : null;

    const markers = list.map(chunk => findUnitMarkers(chunk.text, entry));
    const first = markers.flat()[0] || null;

    const lfFallback =
      info.fach && entry
        ? `${info.fach}${entry.jg}-LF${padNumber(info.lf)}_${info.lfTitle}`
        : info.fallbackLabel;

    let current = first && info.fach
      ? { jg: first.jg, lf: first.lf, nr: 1, title: "" }
      : null;

    list.forEach((chunk, position) => {
      let assigned = current;

      for (const marker of markers[position]) {
        if (marker.index <= chunk.text.length / 2 || !assigned) {
          assigned = marker;
        }

        current = marker;
      }

      chunk.unitLabel =
        assigned && info.fach
          ? unitLabel({ fach: info.fach, ...assigned })
          : lfFallback;
    });
  }
}


function subjectCode({ subjectId, subjectName }) {
  const id = comparableTitle(subjectId);

  if (SUBJECT_CODES[id]) return SUBJECT_CODES[id];

  const bracket = /\(([A-Za-z]{2,4})\)/.exec(String(subjectName || ""));

  if (bracket) return bracket[1].toUpperCase();

  const name = comparableTitle(subjectName).split(" ")[0];

  return SUBJECT_CODES[name] || null;
}


/*
 * Quelle für ein Thema aus public/flashcards.json bzw. dem Quizpool:
 * Jahrgang, Fach, Lernfeld und Thema. Die Nummer stammt aus dem Katalog;
 * Fächer ohne Katalog (zum Beispiel Englisch) verwenden die Reihenfolge
 * der Themen innerhalb des Bereichs (order, beginnend bei 1).
 */
export function topicUnitLabel({
  gradeId,
  subjectId,
  subjectName,
  fieldId,
  fieldName,
  title,
  order = null
}) {
  const fach = subjectCode({ subjectId, subjectName });
  const jg = Number(gradeId);

  if (!fach || !Number.isInteger(jg) || !cleanLabelText(title)) {
    return null;
  }

  const lfMatch =
    /^lf(\d{1,2})/i.exec(String(fieldId || "")) ||
    /Lernfeld\s*(\d{1,2})/i.exec(String(fieldName || ""));

  const lf = lfMatch ? Number(lfMatch[1]) : null;

  const entry = UNIT_CATALOG.find(
    item => item.fach === fach && item.jg === jg && item.lf === lf
  ) || UNIT_CATALOG.find(
    item => item.fach === fach && item.lf === lf && !lf
  );

  let nr = null;

  if (entry) {
    const wanted = comparableTitle(title);

    const position = entry.units.findIndex(unit => {
      const candidate = comparableTitle(unit);

      return wanted === candidate || wanted.startsWith(candidate + " ");
    });

    if (position >= 0) nr = position + 1;
  } else if (Number.isInteger(order) && order > 0) {
    nr = order;
  }

  return unitLabel({ fach, jg, lf, nr, title });
}
