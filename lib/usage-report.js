import { NO_CLASS_GROUP, TEACHER_GROUP } from "./usage.js";

/*
 * Baut den Inhalt der monatlichen Auswertung (HTML und Text).
 *
 * records: [{ studentClass, lastName, firstName, person, messages }]
 * Je Person werden alle Bots zusammengefasst; die Aufteilung nach Bot steht
 * in zusätzlichen Spalten.
 */

const COLLATOR = new Intl.Collator("de", {
  sensitivity: "base",
  numeric: true
});

const BOT_NAMES = {
  tina: "Tina",
  christian: "Christian",
  hakan: "Hakan",
  elke: "Elke",
  frank: "Frank",
  claudia: "Claudia",
  sarah: "Sarah",
  sophie: "Sophie",
  timo: "Timo"
};


function botName(person) {
  return (
    BOT_NAMES[person] ||
    String(person || "?").charAt(0).toUpperCase() +
      String(person || "?").slice(1)
  );
}


export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}


function groupRank(name) {
  if (name === TEACHER_GROUP) return 2;
  if (name === NO_CLASS_GROUP) return 1;

  return 0;
}


export function summarize(records) {
  const groups = new Map();
  const botTotals = new Map();

  for (const record of records) {
    if (!groups.has(record.studentClass)) {
      groups.set(record.studentClass, new Map());
    }

    const people = groups.get(record.studentClass);
    const personKey = `${record.lastName}||${record.firstName}`;

    if (!people.has(personKey)) {
      people.set(personKey, {
        lastName: record.lastName,
        firstName: record.firstName,
        total: 0,
        bots: new Map()
      });
    }

    const person = people.get(personKey);

    person.total += record.messages;
    person.bots.set(
      record.person,
      (person.bots.get(record.person) || 0) + record.messages
    );

    botTotals.set(
      record.person,
      (botTotals.get(record.person) || 0) + record.messages
    );
  }

  const classNames = [...groups.keys()].sort((a, b) =>
    groupRank(a) - groupRank(b) || COLLATOR.compare(a, b)
  );

  const classes = classNames.map(name => {
    const people = [...groups.get(name).values()].sort(
      (a, b) =>
        COLLATOR.compare(a.lastName, b.lastName) ||
        COLLATOR.compare(a.firstName, b.firstName)
    );

    const bots = [
      ...new Set(people.flatMap(person => [...person.bots.keys()]))
    ].sort((a, b) => COLLATOR.compare(botName(a), botName(b)));

    return {
      name,
      people,
      bots,
      total: people.reduce((sum, person) => sum + person.total, 0)
    };
  });

  return {
    classes,
    botTotals: [...botTotals.entries()].sort(
      (a, b) => b[1] - a[1]
    ),
    people: classes.reduce((sum, item) => sum + item.people.length, 0),
    messages: classes.reduce((sum, item) => sum + item.total, 0)
  };
}


const TABLE_STYLE =
  "border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px;";
const HEAD_STYLE = "background:#f0f0f0;";


export function buildReportHtml(records, label, { preview = false } = {}) {
  const summary = summarize(records);

  let html = `
    <div style="font-family:Arial,sans-serif;font-size:14px;color:#111;">
    <h2>Nutzungsstatistik CWE-Chatbot${preview ? " (Vorschau)" : ""}</h2>
    <p>Auswertungszeitraum: <strong>${escapeHtml(label)}</strong></p>
    <p>
      Gezählt wird jede Nachricht, auf die ein Bot geantwortet hat.
      Personen ohne Nachricht erscheinen nicht.
    </p>
  `;

  for (const group of summary.classes) {
    html += `
      <h3 style="margin-top:28px;">${escapeHtml(group.name)}
        <span style="font-weight:400;font-size:13px;">
          (${group.people.length} ${group.people.length === 1 ? "Person" : "Personen"})
        </span>
      </h3>
      <table cellpadding="6" cellspacing="0" border="1" style="${TABLE_STYLE}">
        <thead>
          <tr style="${HEAD_STYLE}">
            <th align="left">Nachname</th>
            <th align="left">Vorname</th>
            <th align="right">Gesamt</th>
            ${group.bots
              .map(
                bot =>
                  `<th align="right">${escapeHtml(botName(bot))}</th>`
              )
              .join("")}
          </tr>
        </thead>
        <tbody>
    `;

    for (const person of group.people) {
      html += `
          <tr>
            <td>${escapeHtml(person.lastName)}</td>
            <td>${escapeHtml(person.firstName || "–")}</td>
            <td align="right"><strong>${person.total}</strong></td>
            ${group.bots
              .map(
                bot =>
                  `<td align="right">${person.bots.get(bot) || "–"}</td>`
              )
              .join("")}
          </tr>
      `;
    }

    html += `
          <tr style="${HEAD_STYLE}">
            <td colspan="2"><strong>Summe ${escapeHtml(group.name)}</strong></td>
            <td align="right"><strong>${group.total}</strong></td>
            ${group.bots
              .map(bot => {
                const sum = group.people.reduce(
                  (total, person) => total + (person.bots.get(bot) || 0),
                  0
                );

                return `<td align="right"><strong>${sum}</strong></td>`;
              })
              .join("")}
          </tr>
        </tbody>
      </table>
    `;
  }

  html += `
    <h3 style="margin-top:32px;">Gesamt</h3>
    <p>
      <strong>${summary.people}</strong> Personen,
      <strong>${summary.messages}</strong> Nachrichten
    </p>
    <table cellpadding="6" cellspacing="0" border="1" style="${TABLE_STYLE}">
      <thead>
        <tr style="${HEAD_STYLE}">
          <th align="left">Bot</th>
          <th align="right">Nachrichten</th>
        </tr>
      </thead>
      <tbody>
        ${summary.botTotals
          .map(
            ([bot, count]) => `
        <tr>
          <td>${escapeHtml(botName(bot))}</td>
          <td align="right">${count}</td>
        </tr>`
          )
          .join("")}
      </tbody>
    </table>
    </div>
  `;

  return html;
}


export function buildReportText(records, label, { preview = false } = {}) {
  const summary = summarize(records);
  const lines = [
    `Nutzungsstatistik CWE-Chatbot${preview ? " (Vorschau)" : ""}`,
    `Auswertungszeitraum: ${label}`,
    ""
  ];

  for (const group of summary.classes) {
    lines.push(
      `${group.name} (${group.people.length} ` +
        `${group.people.length === 1 ? "Person" : "Personen"})`
    );

    for (const person of group.people) {
      const bots = group.bots
        .filter(bot => person.bots.get(bot))
        .map(bot => `${botName(bot)} ${person.bots.get(bot)}`)
        .join(", ");

      lines.push(
        `  ${person.lastName}, ${person.firstName || "–"}: ${person.total}` +
          (bots ? ` (${bots})` : "")
      );
    }

    lines.push(`  Summe ${group.name}: ${group.total}`, "");
  }

  lines.push(
    `Gesamt: ${summary.people} Personen, ${summary.messages} Nachrichten`,
    ...summary.botTotals.map(
      ([bot, count]) => `  ${botName(bot)}: ${count}`
    )
  );

  return lines.join("\n");
}
