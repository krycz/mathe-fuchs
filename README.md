# Mathe-Fuchs

A small, mobile-friendly arithmetic practice app for first grade in the Swiss school system. Exercises include addition, subtraction, and number bonds. Parents can configure exercise types and difficulty without a password, and can manage multiple children from the selector.

The child-facing interface is German by default and can be switched to English. Parent settings, project documentation, and operational errors are in English.

## Getting started

Open `index.html` directly in a browser or serve it with a static web server, for example:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`. Children, settings, and individual answers are stored locally in the browser. The progress view shows the accuracy rate for the last seven days and for each exercise type.

The twenty-frame is hidden at the start of each exercise. Children can show it whenever they need it, and it also appears after an incorrect answer. Tap its circles to mark them for counting.

## Optional: connect Google Sheets

To read and write progress to a spreadsheet, the app uses a Google Apps Script web app endpoint:

1. Create a Google spreadsheet and add the following script through **Extensions → Apps Script**.
2. Deploy it through **Deploy → New deployment → Web app**. Choose your own account as the executing account and set access to **Anyone** (without Google sign-in). The app sends uploads without Google credentials, so restricted deployments will not work. Read the privacy note below before making the endpoint public.
3. Paste the deployed web app URL (ending in `/exec`) into **Google Sheets connection** in the parent settings and click **Connect**. On the first connection, the script creates the `Progress` sheet and header row if the sheet is empty.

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

When a Google Sheets URL is added, existing local attempts are uploaded; subsequent answers are saved locally and sent to the sheet. Connecting also imports attempts already present in the sheet. The endpoint URL is saved in this browser's local storage (not a cookie). Local practice works without a connection.

**Privacy:** Anyone who obtains a publicly reachable Apps Script URL may be able to read or add progress rows. Choose the most restrictive deployment access that works for your setup, avoid surnames or other sensitive information, and treat the URL as shareable data access. The parent settings in the app do not require a password.
