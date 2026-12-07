# PHARMA SMART Contact Form Setup

The Contact page is a static frontend (Firebase Hosting) and cannot safely send email
directly with SMTP/API credentials. Email is sent by a Google Apps Script Web App in
the owner's Google account.

- **Destination inbox (never shown on the site):** `lenchataye@gmail.com`
- **Public contact email shown on the site:** `fetraourmer@eaglopen.org`
- **Email subject:** `New Contact Message | PHARMA SMART`

## How submission and confirmation work

1. The visitor fills the form and presses **Send message**.
2. `app.js` validates the fields, disables the form and shows a loading notification.
3. The message is posted into a hidden iframe to the Apps Script Web App.
4. The Apps Script sends the green branded email and answers with a tiny HTML page that
   `postMessage`s `{ source: 'pharma-smart-contact', status: 'success', token }` back to the page.
5. Only after that confirmation arrives does the page show
   **"Message Sent Successfully!"** and clear the form.

A hidden iframe is used because browsers block reading Apps Script responses with
`fetch()` (CORS), and an opaque `no-cors` response could never confirm delivery.
If no confirmation arrives within 25 seconds the visitor sees an error notification,
the button becomes active again, and they can retry.

## 1) Create / update the Apps Script

1. Open https://script.google.com while signed in as `lenchataye@gmail.com`.
2. Create a project named `PHARMA SMART Contact` (or open your existing one).
3. Replace the code with the contents of `PHARMA_SMART_APPS_SCRIPT.gs`.
4. Confirm the recipient constant at the top:
   ```js
   var PHARMA_SMART_RECIPIENT = 'lenchataye@gmail.com';
   ```
5. Save the project.

## 2) Deploy as a Web App

1. Click **Deploy** -> **New deployment**.
2. Select type: **Web app**.
3. Set:
   - **Description:** PHARMA SMART Contact
   - **Execute as:** Me
   - **Who has access:** Anyone
4. Click **Deploy** and authorize the permissions when Google asks
   (the script needs permission to send email as you).
5. Copy the **Web app URL** (it ends with `/exec`).
   Use the `/exec` URL, not the `/dev` URL.

> If you change the script later, create a **new version**:
> Deploy -> Manage deployments -> Edit -> Version: New version -> Deploy.

## 3) Connect the frontend

Open `contact-config.js` and paste the URL:

```js
window.PHARMA_SMART_CONTACT_ENDPOINT = "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec";
```

No other file needs the URL. Do not put SMTP passwords, Gmail passwords or API keys
in `contact-config.js`, `app.js` or `index.html` - the Apps Script holds the email
permission on the server side.

## 4) Test

1. Serve the folder locally (`python -m http.server 8000` or Live Server).
2. Open `#/contact`.
3. Submit a real message and verify:
   - the button shows "Sending..." and is disabled
   - the success notification appears only after the server confirms
   - the form is cleared
   - the email arrives at `lenchataye@gmail.com` with subject
     `New Contact Message | PHARMA SMART` and the visitor's address as Reply-To
4. Test validation: empty form and an invalid email are rejected without sending.
5. Stop the Apps Script deployment temporarily (or use a wrong URL) and verify the
   error notification appears and the button becomes active again.

## 5) Deploy the website

Deploy the site to Firebase Hosting as usual. `contact-config.js` contains only the
public Web App URL - no secrets.

## Troubleshooting

- **"The contact form is not configured yet":** the placeholder URL is still in
  `contact-config.js`.
- **Error notification / timeout, no email:**
  - confirm the deployment is a **Web app** with **Execute as: Me** and
    **Who has access: Anyone**
  - confirm you pasted the `/exec` URL
  - confirm the deployed script is the PHARMA SMART one (the old EAGLOPEN script
    does not implement the confirmation page)
  - after editing the script, deploy a **new version**
- **Email arrives but the page shows an error:** the deployment is returning an old
  version of the script without the confirmation page - deploy a new version.

## Spam protection

The form has a honeypot field and the script validates every field again on the
server. For higher volume, add reCAPTCHA or rate limiting in the Apps Script.
