import { UNKNOWN_USER } from "./usage.js";

/*
 * Baut den Inhalt der monatlichen Auswertung (HTML und Text).
 *
 * records: [{ networkUser, person, messages }]
 * Die Zahlen stehen pro Netzwerk-Benutzername (zum Beispiel eg26-123),
 * aufgeteilt nach Aufgabe. Namen und Klassen kommen nicht vor.
 */

const COLLATOR = new Intl.Collator("de", {
  sensitivity: "base",
  numeric: true
});

const BOT_NAMES = {
  tina: "Verstehen & Nachfragen",
  christian: "Aufgaben- & Falltraining",
  hakan: "Lernkontrolle & Quiz",
  elke: "Schule & Formalia",
  frank: "Schul- & Dienstrecht",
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


function cohortOf(networkUser) {
  const match = /^(eg\d{2})-/.exec(networkUser);

  return match ? match[1] : UNKNOWN_USER;
}


export function summarize(records) {
  const users = new Map();
  const botTotals = new Map();
  const cohorts = new Map();

  for (const record of records) {
    if (!users.has(record.networkUser)) {
      users.set(record.networkUser, {
        networkUser: record.networkUser,
        total: 0,
        bots: new Map()
      });
    }

    const user = users.get(record.networkUser);

    user.total += record.messages;
    user.bots.set(
      record.person,
      (user.bots.get(record.person) || 0) + record.messages
    );

    botTotals.set(
      record.person,
      (botTotals.get(record.person) || 0) + record.messages
    );
  }

  const sortedUsers = [...users.values()].sort((a, b) => {
    if (a.networkUser === UNKNOWN_USER) return 1;
    if (b.networkUser === UNKNOWN_USER) return -1;

    return COLLATOR.compare(a.networkUser, b.networkUser);
  });

  for (const user of sortedUsers) {
    const cohort = cohortOf(user.networkUser);

    if (!cohorts.has(cohort)) {
      cohorts.set(cohort, { name: cohort, people: 0, messages: 0 });
    }

    const entry = cohorts.get(cohort);

    entry.people += 1;
    entry.messages += user.total;
  }

  const bots = [
    ...new Set(sortedUsers.flatMap(user => [...user.bots.keys()]))
  ].sort((a, b) => COLLATOR.compare(botName(a), botName(b)));

  return {
    users: sortedUsers,
    bots,
    cohorts: [...cohorts.values()].sort((a, b) => {
      if (a.name === UNKNOWN_USER) return 1;
      if (b.name === UNKNOWN_USER) return -1;

      return COLLATOR.compare(a.name, b.name);
    }),
    botTotals: [...botTotals.entries()].sort((a, b) => b[1] - a[1]),
    people: sortedUsers.length,
    messages: sortedUsers.reduce((sum, user) => sum + user.total, 0)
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
      Gezählt wird jede Nachricht, auf die der BSZ PANda geantwortet hat, pro
      Netzwerk-Benutzername. Lehrkräfte werden nicht ausgewertet.
    </p>

    <table cellpadding="6" cellspacing="0" border="1" style="${TABLE_STYLE}">
      <thead>
        <tr style="${HEAD_STYLE}">
          <th align="left">Netzwerk-Benutzername</th>
          <th align="right">Gesamt</th>
          ${summary.bots
            .map(
              bot => `<th align="right">${escapeHtml(botName(bot))}</th>`
            )
            .join("")}
        </tr>
      </thead>
      <tbody>
  `;

  for (const user of summary.users) {
    html += `
        <tr>
          <td>${escapeHtml(user.networkUser)}</td>
          <td align="right"><strong>${user.total}</strong></td>
          ${summary.bots
            .map(
              bot => `<td align="right">${user.bots.get(bot) || "–"}</td>`
            )
            .join("")}
        </tr>
    `;
  }

  html += `
        <tr style="${HEAD_STYLE}">
          <td><strong>Summe</strong></td>
          <td align="right"><strong>${summary.messages}</strong></td>
          ${summary.bots
            .map(bot => {
              const sum = summary.users.reduce(
                (total, user) => total + (user.bots.get(bot) || 0),
                0
              );

              return `<td align="right"><strong>${sum}</strong></td>`;
            })
            .join("")}
        </tr>
      </tbody>
    </table>

    <h3 style="margin-top:32px;">Nach Jahrgangskürzel</h3>
    <table cellpadding="6" cellspacing="0" border="1" style="${TABLE_STYLE}">
      <thead>
        <tr style="${HEAD_STYLE}">
          <th align="left">Kürzel</th>
          <th align="right">Personen</th>
          <th align="right">Nachrichten</th>
        </tr>
      </thead>
      <tbody>
        ${summary.cohorts
          .map(
            cohort => `
        <tr>
          <td>${escapeHtml(cohort.name)}</td>
          <td align="right">${cohort.people}</td>
          <td align="right">${cohort.messages}</td>
        </tr>`
          )
          .join("")}
      </tbody>
    </table>

    <h3 style="margin-top:32px;">Gesamt</h3>
    <p>
      <strong>${summary.people}</strong>
      ${summary.people === 1 ? "Benutzername" : "Benutzernamen"},
      <strong>${summary.messages}</strong> Nachrichten
    </p>
    <table cellpadding="6" cellspacing="0" border="1" style="${TABLE_STYLE}">
      <thead>
        <tr style="${HEAD_STYLE}">
          <th align="left">Aufgabe</th>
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
    "",
    "Nachrichten pro Netzwerk-Benutzername (Lehrkräfte nicht enthalten):"
  ];

  for (const user of summary.users) {
    const bots = summary.bots
      .filter(bot => user.bots.get(bot))
      .map(bot => `${botName(bot)} ${user.bots.get(bot)}`)
      .join(", ");

    lines.push(
      `  ${user.networkUser}: ${user.total}` + (bots ? ` (${bots})` : "")
    );
  }

  lines.push("", "Nach Jahrgangskürzel:");

  for (const cohort of summary.cohorts) {
    lines.push(
      `  ${cohort.name}: ${cohort.people} ${cohort.people === 1 ? "Person" : "Personen"}, ${cohort.messages} Nachrichten`
    );
  }

  lines.push(
    "",
    `Gesamt: ${summary.people} Benutzernamen, ${summary.messages} Nachrichten`,
    ...summary.botTotals.map(
      ([bot, count]) => `  ${botName(bot)}: ${count}`
    )
  );

  return lines.join("\n");
}
