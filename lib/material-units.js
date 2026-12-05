/*
 * Quellenangaben für Unterrichtsmaterialien.
 *
 * Format: Fachkürzel + Jahrgangsstufe [-LF + Lernfeld] - Nummer _ Titel
 * Beispiele: KSK11-LF08-04_Inventar, ENG12-02_Tasks in the Retail Sector
 *
 * Das Lernfeld steht immer dabei, außer bei Fächern ohne Lernfelder
 * (Deutsch, Religion, Englisch, PuG).
 *
 * Gemeinsam genutzt von Chat (server.js), Quiz (lib/learning-materials.js,
 * lib/quiz-pool.js), Lernkarten (api/flashcards.js) und der Themenauswahl
 * (api/unit-labels.js).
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

const STOP_WORDS = new Set([
  "und", "der", "die", "das", "des", "den", "dem", "im", "in", "bei",
  "von", "zu", "zur", "zum", "fuer", "mit", "auf", "aus", "an", "als",
  "ein", "eine", "einer", "ueber", "nach", "wozu"
]);

// Kopfzeile einer Unterrichtseinheit im Material, zum Beispiel
// "12-LF11_Geschäftsprozesse erfolgsorientiert steuern" + Zeilenumbruch
// + "02_Kalkulation und GuV".
const UNIT_MARKER_PATTERN =
  /(?:^|\n)[ \t\u00a0]*(\d{1,2})-LF(\d{1,2})_([^\n]{2,150})\n[ \t\u00a0]*(\d{1,2})_([^\n]{2,150})/g;

// "NN_Titel" an beliebiger Stelle (auch mitten in einer langen Zeile).
const INLINE_UNIT_PATTERN =
  /(?<![\p{L}\p{N}])(\d{1,2})_[ \t\u00a0]*([\p{L}][^\n]{1,100})/gu;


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


function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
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


function unitMatchers(entry) {
  if (!entry.matchers) {
    entry.matchers = entry.units.map((unit, index) => {
      const title = escapeRegExp(comparableTitle(unit));
      const nr = index + 1;

      return new RegExp(
        `^(?:[a-z0-9]+ ){0,2}0?${nr} ${title}(?: |$)`
      );
    });
  }

  return entry.matchers;
}


/*
 * Erkennt Kopfzeilen von Unterrichtseinheiten:
 * 1. vollständige Kopfzeile "NN-LFNN_Titel" + "NN_Titel"
 * 2. Zeilen wie "04_Inventar", "4. Inventar", "Einheit 04: Inventar" oder
 *    "## 04 Inventar", sofern Nummer und Titel zum Katalog passen
 * 3. "04_Inventar" an beliebiger Stelle innerhalb einer Zeile
 */
function findUnitMarkers(text, entry) {
  const found = [];

  const add = (index, nr, jg, lf, title) => {
    if (
      found.some(
        item => item.nr === nr && Math.abs(item.index - index) < 400
      )
    ) {
      return;
    }

    found.push({ index, jg, lf, nr, title });
  };

  for (const match of text.matchAll(UNIT_MARKER_PATTERN)) {
    add(
      match.index,
      Number(match[4]),
      Number(match[1]),
      Number(match[2]),
      match[5]
    );
  }

  if (entry) {
    const matchers = unitMatchers(entry);
    const titles = entry.units.map(comparableTitle);
    let offset = 0;

    for (const line of text.split("\n")) {
      const index = offset;

      offset += line.length + 1;

      if (!line.trim() || line.length > 120) continue;

      const comparable = comparableTitle(line);

      const position = matchers.findIndex(matcher =>
        matcher.test(comparable)
      );

      if (position >= 0) {
        add(index, position + 1, entry.jg, entry.lf, entry.units[position]);
      }
    }

    for (const match of text.matchAll(INLINE_UNIT_PATTERN)) {
      const nr = Number(match[1]);

      if (nr < 1 || nr > titles.length) continue;

      const title = comparableTitle(match[2]);

      if (
        title === titles[nr - 1] ||
        title.startsWith(titles[nr - 1] + " ")
      ) {
        add(match.index, nr, entry.jg, entry.lf, entry.units[nr - 1]);
      }
    }
  }

  return found.sort((a, b) => a.index - b.index);
}


/*
 * Notlösung, wenn im ganzen Dokument keine nummerierte Kopfzeile vorkommt:
 * Zeilen, die ausschließlich den Titel einer Einheit enthalten, in
 * aufsteigender Reihenfolge der Einheiten.
 */
function titleOnlyMarkers(text, entry, state) {
  const found = [];
  const titles = entry.units.map(comparableTitle);
  let offset = 0;

  for (const line of text.split("\n")) {
    const index = offset;

    offset += line.length + 1;

    if (!line.trim() || line.length > 120) continue;

    const comparable = comparableTitle(line);
    const position = titles.indexOf(comparable);

    if (position < 0 || position + 1 < state.lastNr) continue;

    state.lastNr = position + 1;

    found.push({
      index,
      jg: entry.jg,
      lf: entry.lf,
      nr: position + 1,
      title: entry.units[position]
    });
  }

  return found;
}


function titleStems(title) {
  return comparableTitle(title)
    .split(" ")
    .filter(word => word.length >= 4 && !STOP_WORDS.has(word))
    .map(word => word.slice(0, Math.min(12, Math.max(4, word.length - 1))));
}


/*
 * Letzte Notlösung für Dokumente ohne jede erkennbare Kopfzeile:
 * Die Abschnitte folgen den Einheiten in aufsteigender Reihenfolge. Pro
 * Abschnitt wird gezählt, wie oft die Stichwörter jeder Einheit (aus dem
 * Titel) vorkommen; eine Reihenfolge, die nie zurückspringt, wird mit
 * dynamischer Programmierung gesucht. Das Ergebnis ist eine Schätzung.
 */
function estimateUnits(list, entry) {
  const count = entry.units.length;
  const stems = entry.units.map(titleStems);

  const texts = list.map(chunk =>
    " " + comparableTitle(chunk.text)
  );

  const documentFrequency = new Map();

  for (const stem of new Set(stems.flat())) {
    let frequency = 0;

    for (const text of texts) {
      if (text.includes(" " + stem)) frequency++;
    }

    documentFrequency.set(stem, frequency);
  }

  const scores = texts.map(text =>
    stems.map(unitStems => {
      let score = 0;

      for (const stem of unitStems) {
        const occurrences = text.split(" " + stem).length - 1;

        if (!occurrences) continue;

        const rarity = Math.log(
          (texts.length + 1) / (1 + documentFrequency.get(stem))
        );

        score += Math.log(1 + occurrences) * rarity;
      }

      return score;
    })
  );

  const penalty = 0.6;
  const best = [];
  const from = [];

  for (let index = 0; index < texts.length; index++) {
    best.push(new Array(count).fill(-Infinity));
    from.push(new Array(count).fill(0));

    for (let unit = 0; unit < count; unit++) {
      if (index === 0) {
        best[index][unit] = scores[index][unit] - penalty * unit;
        continue;
      }

      let bestValue = -Infinity;
      let bestPrevious = 0;

      for (let previous = 0; previous <= unit; previous++) {
        const value =
          best[index - 1][previous] -
          (previous === unit ? 0 : penalty * (unit - previous));

        if (value > bestValue) {
          bestValue = value;
          bestPrevious = previous;
        }
      }

      best[index][unit] = bestValue + scores[index][unit];
      from[index][unit] = bestPrevious;
    }
  }

  let unit = best[best.length - 1].indexOf(
    Math.max(...best[best.length - 1])
  );

  const result = new Array(texts.length);

  for (let index = texts.length - 1; index >= 0; index--) {
    result[index] = unit + 1;
    unit = from[index][unit];
  }

  const totalScore = scores.flat().reduce((sum, value) => sum + value, 0);

  return totalScore > 0 ? result : null;
}


/*
 * Setzt bei jedem Abschnitt (chunk.file oder chunk.path, chunk.section,
 * chunk.text) das Feld unitLabel, zum Beispiel
 * "KSK11-LF08-04_Inventar".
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

    let markers = list.map(chunk => findUnitMarkers(chunk.text, entry));

    if (entry && !markers.flat().length) {
      const state = { lastNr: 1 };

      markers = list.map(chunk =>
        titleOnlyMarkers(chunk.text, entry, state)
      );
    }

    const lfFallback =
      info.fach && entry
        ? `${info.fach}${entry.jg}-LF${padNumber(info.lf)}_${info.lfTitle}`
        : info.fallbackLabel;

    const first = markers.flat()[0] || null;

    if (entry && !first) {
      const estimate = estimateUnits(list, entry);

      console.warn(
        `Materialindex: Keine Einheiten-Kopfzeilen in ${info.fallbackLabel}; ` +
        (estimate
          ? "Einheiten werden anhand von Stichwörtern geschätzt."
          : "nur das Lernfeld wird angegeben.")
      );

      list.forEach((chunk, position) => {
        chunk.unitLabel = estimate
          ? unitLabel({
              fach: info.fach,
              jg: entry.jg,
              lf: entry.lf,
              nr: estimate[position]
            })
          : lfFallback;
      });

      continue;
    }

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


function titleMatches(entry, title) {
  const wanted = comparableTitle(title);

  return entry.units.findIndex(unit => {
    const candidate = comparableTitle(unit);

    return wanted === candidate || wanted.startsWith(candidate + " ");
  });
}


/*
 * Fach, Jahrgang, Lernfeld, Nummer und Titel eines Themas aus
 * public/flashcards.json bzw. dem Quizpool.
 *
 * Das Lernfeld wird zuerst aus Bereichs-ID bzw. -Name gelesen (zum Beispiel
 * "lf08" oder "Lernfeld 08: …"). Gelingt das nicht, wird es über Fach,
 * Jahrgang und Thementitel aus dem Katalog bestimmt. Fächer ohne Katalog
 * (zum Beispiel Englisch) nummerieren nach der Reihenfolge im Bereich
 * (order, beginnend bei 1).
 */
export function topicUnitInfo({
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
    /lf\s*[-_ ]?(\d{1,2})/i.exec(String(fieldId || "")) ||
    /Lernfeld\s*[-_ :]?(\d{1,2})/i.exec(String(fieldName || "")) ||
    /\bLF\s*[-_ ]?(\d{1,2})/i.exec(String(fieldName || ""));

  let lf = lfMatch ? Number(lfMatch[1]) : null;

  let entry = lf
    ? UNIT_CATALOG.find(
        item => item.fach === fach && item.jg === jg && item.lf === lf
      )
    : null;

  if (!entry) {
    const candidates = UNIT_CATALOG.filter(
      item =>
        item.fach === fach &&
        item.jg === jg &&
        titleMatches(item, title) >= 0
    );

    if (candidates.length === 1 || (!lf && candidates.length)) {
      entry = candidates[0];
      lf = entry.lf;
    }
  }

  let nr = null;

  if (entry) {
    const position = titleMatches(entry, title);

    if (position >= 0) nr = position + 1;
  } else if (
    !lf &&
    !UNIT_CATALOG.some(item => item.fach === fach && item.jg === jg) &&
    Number.isInteger(order) &&
    order > 0
  ) {
    nr = order;
  }

  return { fach, jg, lf, nr, title: cleanLabelText(title) };
}


// Zum Beispiel "KSK11-LF08-04_Inventar".
export function topicUnitLabel(parameters) {
  const info = topicUnitInfo(parameters);

  return info ? unitLabel(info) : null;
}


// Zum Beispiel "04_Inventar" für die Themenauswahl.
export function topicNumberedTitle(parameters) {
  const info = topicUnitInfo(parameters);

  if (!info) return cleanLabelText(parameters.title);

  const title =
    (info.nr &&
      UNIT_CATALOG.find(
        item =>
          item.fach === info.fach &&
          item.jg === info.jg &&
          item.lf === info.lf
      )?.units[info.nr - 1]) ||
    info.title;

  return info.nr ? `${padNumber(info.nr)}_${title}` : title;
}
