# Connect the join form to Google Sheets

The "Join the society" form on the home page writes every registration into a
Google Sheet. No backend server, no cost.

```
Join form  ──POST──►  Apps Script web app  ──►  your Google Sheet (adds a row)
```

## What the form sends

| Form field | Sent as | A column whose header contains… |
|---|---|---|
| (time of submit) | `timestamp` | *timestamp* |
| Name | `fullName` | *name* |
| Email | `email` | *email* |
| (email prefix) | `studentId` | *student id*, *roll no* |
| Phone | `contact` | *contact*, *phone*, *whatsapp*, *mobile* |
| Level | `level` | *level*, *year* |
| Residential State | `residentialState` | *state* |
| House | `house` | *house* |
| Finance interests | `financeInterests` (joined with commas) | *interest* |
| Suggestions | `suggestions` | *suggestion*, *expectation* |
| Code of Conduct | `codeOfConductAgreed` | *conduct* |
| (derived from email) | `program` | *program*, *degree* |

The script matches columns **by their header text, not their position**. So you
can keep your existing sheet exactly as it is (for example the old Google Form
columns "Student Email ID", "Contact (WhatsApp)", "Year/Level", "Areas of
interest in finance"...) and rows land in the right columns. A column that
matches nothing is left blank; a form value with no column is simply not saved.

## 1. Pick the sheet

- **Existing sheet:** open it and note the exact **tab name** (bottom of the
  window), e.g. `Form Responses 1`. Row 1 must be the headers.
- **New sheet:** create a blank sheet and leave the tab empty. The script writes
  the headers for you the first time.

## 2. Add the Apps Script

1. In the sheet: **Extensions → Apps Script**.
2. Delete whatever is there and paste:

```javascript
// Amartya join form → Google Sheet.
const SHEET_NAME = 'Form Responses 1'; // ← your tab name

const DEFAULT_HEADERS = [
  'Timestamp', 'Name', 'Email', 'Student ID', 'Contact', 'Level',
  'Residential State', 'House', 'Finance interests', 'Suggestions',
  'Code of conduct', 'Programme',
];

// Which form value goes in which column. A column matches when its header
// (lower-cased, letters and digits only) contains one of the words.
// First match wins, so keep the loosest word ('name') last.
const COLUMNS = [
  ['timestamp', ['timestamp']],
  ['email', ['email']],
  ['studentId', ['studentid', 'rollno', 'rollnumber', 'enrollment']],
  ['contact', ['contact', 'phone', 'whatsapp', 'mobile']],
  ['level', ['level', 'year']],
  ['residentialState', ['state']],
  ['house', ['house']],
  ['financeInterests', ['interest']],
  ['suggestions', ['suggestion', 'expectation']],
  ['codeOfConductAgreed', ['conduct']],
  ['program', ['program', 'degree']],
  ['fullName', ['name']],
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000); // two submissions at once must not clobber each other
  try {
    const data = JSON.parse(e.postData.contents);
    if (!isValid(data)) return reply({ ok: false, error: 'invalid' });

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    if (!sheet) return reply({ ok: false, error: 'tab not found: ' + SHEET_NAME });
    if (sheet.getLastRow() === 0) sheet.appendRow(DEFAULT_HEADERS);

    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const fields = headers.map(fieldFor);

    // One row per email: a repeat submission is ignored, not duplicated.
    const emailCol = fields.indexOf('email');
    if (emailCol !== -1 && sheet.getLastRow() > 1) {
      const existing = sheet
        .getRange(2, emailCol + 1, sheet.getLastRow() - 1, 1)
        .getValues()
        .map((r) => String(r[0]).trim().toLowerCase());
      if (existing.indexOf(data.email.trim().toLowerCase()) !== -1) {
        return reply({ ok: true, duplicate: true });
      }
    }

    sheet.appendRow(fields.map((field) => valueFor(field, data)));
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function isValid(data) {
  return (
    data &&
    typeof data.fullName === 'string' && data.fullName.trim() !== '' &&
    typeof data.email === 'string' && data.email.indexOf('@') > 0
  );
}

function fieldFor(header) {
  const key = String(header).toLowerCase().replace(/[^a-z0-9]/g, '');
  for (const [field, words] of COLUMNS) {
    if (words.some((w) => key.indexOf(w) !== -1)) return field;
  }
  return '';
}

function valueFor(field, data) {
  if (!field) return '';
  if (field === 'timestamp') return new Date();
  let value = data[field];
  if (Array.isArray(value)) value = value.join(', ');
  const text = String(value == null ? '' : value).slice(0, 1000);
  // The endpoint is public: stop values being run as spreadsheet formulas.
  // (Also keeps phone numbers like +91… as text.)
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(
    ContentService.MimeType.JSON
  );
}
```

3. Set `SHEET_NAME` to your tab name, then **Save** (disk icon).
4. **Project Settings** (gear, left) → set **Time zone** to `Asia/Kolkata` so
   timestamps are in IST.

## 3. Deploy it as a web app

1. **Deploy → New deployment** → gear icon → **Web app**.
2. **Execute as:** Me. **Who has access:** Anyone.
   *(This only exposes the "add a row" endpoint. People cannot read your sheet
   through it.)*
3. **Deploy**, approve the permission prompt, and copy the **Web app URL**. It
   ends in `/exec`.

> When you later **edit** the script, use **Deploy → Manage deployments → pencil
> → Version: New version → Deploy**. "New deployment" creates a *different* URL
> and the site would keep posting to the old script.

## 4. Point the site at it

The variable is `VITE_REGISTRATION_ENDPOINT`.

- **Local:** put it in `.env.local` and restart `npm run dev`.
- **Vercel:** Project → **Settings → Environment Variables** → add it for
  Production (and Preview if you want test submissions), then **redeploy**.
  Vite bakes variables into the build, so changing one needs a new deployment.

```
VITE_REGISTRATION_ENDPOINT=https://script.google.com/macros/s/AKfy…/exec
```

The site posts in `no-cors` mode (Apps Script sends no CORS headers), so the
form cannot read the script's reply: a member always sees success once the
request is sent. That is fine for a sign-up sheet.

## 5. Test it

1. Submit the form on the live (or local) site with a test email.
2. A row appears within a couple of seconds, in the right columns.
3. Submit the same email again: no second row (by design).

No row?

- `SHEET_NAME` doesn't match the tab name exactly.
- You edited the script but didn't deploy a **New version**.
- **Who has access** isn't **Anyone**.
- On Vercel: the env var is set but you haven't redeployed.
- In Apps Script, **Executions** (left sidebar) shows each request and any error.

## 6. Keep it safe

- The sheet holds phone numbers and house/state, so keep it shared with the core
  team only. The `/exec` URL only lets people add rows, but treat it as semi-secret:
  set it in the host's env settings rather than committing it.
- To cut spam later, add **Cloudflare Turnstile** to the form and verify the
  token inside `doPost` (`VITE_TURNSTILE_SITE_KEY` is already in `.env.example`).
- This sheet and the dashboard's Supabase database are independent: the sheet is
  the open sign-up list, Supabase powers the signed-in dashboard.
