# Mathe-Fuchs

Eine kleine, mobilfreundliche Rechen-App für die 1. Klasse. Die Aufgaben umfassen Plus, Minus und Zahlenfreunde; Eltern können Aufgabenarten und Schwierigkeit ohne Passwort einstellen. Mehrere Kinder können im Auswahlfeld geführt werden.

## Starten

`index.html` kann direkt im Browser geöffnet oder über einen statischen Webserver bereitgestellt werden, zum Beispiel:

```sh
python3 -m http.server 8000
```

Anschliessend `http://localhost:8000` öffnen. Kinder, Einstellungen und einzelne Antworten werden lokal im Browser gespeichert. Die Fortschrittsanzeige zeigt die Trefferquote der letzten sieben Tage und die Trefferquote je Aufgabenart.

## Google Sheets verbinden (optional)

Die App braucht für das Schreiben und Lesen einer Tabelle einen kleinen Google-Apps-Script-Web-App-Endpunkt:

1. Eine Google-Tabelle erstellen und über **Erweiterungen → Apps Script** das folgende Script einfügen.
2. Unter **Bereitstellen → Neue Bereitstellung → Web-App** bereitstellen. Als ausführendes Konto das eigene Konto wählen und den Zugriff auf **Jeder** (ohne Google-Anmeldung) setzen. Die aktuelle App sendet Uploads ohne Google-Anmeldedaten; eingeschränkte Bereitstellungen funktionieren deshalb nicht. Beachte den Datenschutzhinweis unten, bevor du den Endpunkt öffentlich bereitstellst.
3. Die bereitgestellte Web-App-URL (endet auf `/exec`) im Elternbereich unter **Google-Sheets-Verbindung** einfügen und **Verbinden** drücken. Das Script erstellt das Blatt `Progress` und die Kopfzeile beim ersten Verbinden, wenn das Blatt noch leer ist.

```javascript
const HEADERS = [
  "id", "timestamp", "childId", "childName", "taskType", "difficulty",
  "question", "expectedAnswer", "givenAnswer", "correct"
];

function getProgressSheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName("Progress");
  if (!sheet) sheet = spreadsheet.insertSheet("Progress");
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  }
  return sheet;
}

function doGet(e) {
  const callback = String(e.parameter.callback || "");
  if (!/^matheFuchsCallback[a-zA-Z0-9]+$/.test(callback)) {
    return ContentService.createTextOutput("Invalid callback");
  }
  try {
    if (e.parameter.action !== "initialize") throw new Error("Unsupported action");
    const values = getProgressSheet_().getDataRange().getValues();
    const rows = values.slice(1).filter(row => row[0]).map(row =>
      Object.fromEntries(HEADERS.map((header, index) => [header, row[index]]))
    );
    const response = ContentService.createTextOutput(
      `${callback}(${JSON.stringify({ ok: true, rows })})`
    );
    return response.setMimeType(ContentService.MimeType.JAVASCRIPT);
  } catch (error) {
    return ContentService.createTextOutput(
      `${callback}(${JSON.stringify({ ok: false, error: String(error.message) })})`
    ).setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
}

function doPost(e) {
  try {
    const attempt = JSON.parse(e.parameter.payload);
    const safeValues = HEADERS.map(header => {
      const value = attempt[header] ?? "";
      return typeof value === "string" && /^[\s]*[=+\-@]/.test(value)
        ? `'${value}`
        : value;
    });
    const lock = LockService.getScriptLock();
    lock.waitLock(30000);
    try {
      const sheet = getProgressSheet_();
      const lastRow = sheet.getLastRow();
      const exists = lastRow > 1 && sheet.getRange(2, 1, lastRow - 1, 1)
        .getValues().some(([id]) => String(id) === String(attempt.id));
      if (!exists) sheet.appendRow(safeValues);
      SpreadsheetApp.flush();
    } finally {
      lock.releaseLock();
    }
    return ContentService.createTextOutput("ok");
  } catch (error) {
    return ContentService.createTextOutput("Invalid attempt");
  }
}
```

When a Google Sheets link is added, existing local attempts are uploaded; subsequent answers are saved locally and sent to the sheet. Connecting also imports attempts already present in the sheet. The endpoint URL is saved in this browser's local storage (not a cookie); local practice works without a connection.

**Privacy:** A publicly reachable Apps Script URL can be used by anyone who obtains it to read or add progress rows. Choose the most restrictive deployment access that works for your setup, avoid surnames or other sensitive information, and treat the URL as shareable data access. The parent settings in the app itself do not require a password.
