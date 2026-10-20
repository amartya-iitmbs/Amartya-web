# Connect the join form to Google Sheets

The "Join the society" form on the home page can write every registration
straight into a Google Sheet — the same way a Google Form would, but inside your
own site and design. No backend server, no cost.

**How it fits together**

```
Join form  ──POST──►  Apps Script web app  ──►  your Google Sheet (append a row)
```

The site already does the POST. You add the small script and paste its URL into
one environment variable. That's the whole job.

---

## 1. Prepare the sheet

1. Open your existing Google Sheet (the one connected to your Google Form).
2. The headers match your Google Form columns:

   | Column | Header |
   |---|---|
   | A | Timestamp |
   | B | Name |
   | C | Student Email ID |
   | D | Contact (WhatsApp prefered) |
   | E | Year |
   | F | Residential State |
   | G | House |
   | H | Areas of interest in finance |
   | I | Any suggestions or expectations from the society? |
   | J | Code of conduct: ... |

3. Note your **tab name** (at the bottom of the sheet, e.g. `Form Responses 1` or `Sheet1`).

---

## 2. Add the Apps Script

1. In the sheet: **Extensions → Apps Script**.
2. Delete whatever is there and paste this:

```javascript
// Appends one registration per POST from the Amartya website join form.
const SHEET_NAME = 'Form Responses 1'; // ← change this to your tab name if different

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000); // avoid two submissions clobbering each other
  try {
    const data = JSON.parse(e.postData.contents);
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);

    // Matches your exact 10 columns:
    sheet.appendRow([
      data.timestamp || new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      data.fullName || '',
      data.email || '',
      data.contact || '',
      data.level || data.year || '',
      data.residentialState || '',
      data.house || '',
      Array.isArray(data.financeInterests) ? data.financeInterests.join(', ') : (data.financeInterests || ''),
      data.suggestions || '',
      data.codeOfConductAgreed || 'Yes, I agree'
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
```

3. If your tab name is different, change `SHEET_NAME` to match it.
4. Save (💾 disk icon or `Ctrl+S`).

---

## 3. Deploy it as a web app

1. **Deploy → New deployment**.
2. Gear icon → **Web app**.
3. Settings:
   - **Execute as:** Me (your Google account — it owns the sheet)
   - **Who has access:** **Anyone**
     *(This exposes only the append endpoint, not the sheet. People still can't
     read your data — the script only writes.)*
4. **Deploy**. Approve the permission prompt the first time.
5. Copy the **Web app URL**. It ends in `/exec`, like
   `https://script.google.com/macros/s/AKfy…/exec`.

> Every time you **edit** the script you must **Deploy → Manage deployments →
> edit → Version: New version** for the change to go live. A fresh "New
> deployment" gives a *different* URL — avoid that unless you mean to.

---

## 4. Point the site at it

Add the URL to your environment (local `.env.local`, and your Cloudflare/Vercel
project settings for production):

```
VITE_REGISTRATION_ENDPOINT=https://script.google.com/macros/s/AKfy…/exec
```

Restart `npm run dev` (Vite only reads env vars at startup). Done — every
submission now appends a row.

The site already handles the Google-specific quirk: Apps Script doesn't send
CORS headers, so the form posts in `no-cors` mode and treats a completed request
as success. That means **the form can't see a server-side error** from Apps
Script — if a row ever fails to write, the member still sees success. For a
simple sign-up sheet that trade-off is fine; if you later need guaranteed
delivery and error reporting, move to the Supabase path in
`dashboard-backend.md` §5.

---

## 5. Test it

1. With the endpoint set, open the site, fill the join form, submit.
2. Check the sheet — a new row should appear within a second or two.
3. In the browser dev tools **Network** tab you'll see the POST to
   `script.google.com` return (opaque, status 0 — that's expected with
   `no-cors`).

If no row appears:
- The tab name in the script doesn't match `SHEET_NAME`.
- You edited the script but didn't deploy a **new version**.
- "Who has access" isn't set to **Anyone**.

---

## 6. Keep it clean

- **Don't** commit the `/exec` URL to git if the sheet is sensitive — treat it
  like a secret and set it only in the host's env settings. (It's a write-only
  endpoint, but anyone with it can append rows, i.e. spam you.)
- To cut spam, add **Cloudflare Turnstile** to the form later and verify the
  token inside `doPost` before appending (there's a `VITE_TURNSTILE_SITE_KEY`
  slot already in `.env.example`).
- This sheet and the dashboard's Supabase database are independent. Many
  societies run exactly this: **Google Sheet for the open sign-up**, Supabase
  only for the signed-in dashboard. You can keep both.
