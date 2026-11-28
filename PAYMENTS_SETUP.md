# Wanderlust Travels backend services

This project uses a small Flask server to serve the website and make M-Pesa
Daraja API requests from the server. It is locked to the Safaricom sandbox;
it cannot send requests to the live M-Pesa API. The sandbox STK request always
uses a fixed KES 1 test amount. Bank transfer is not connected.

The Flask server also delivers Contact page messages over SMTP locally or
through Resend's HTTPS API on Render, and provides
the site-wide AI travel assistant through the OpenAI API. Both services require
local credentials before they can send real requests.

## Public preview on Render

The root `render.yaml` configures a Python web service and runs Flask through
Gunicorn. Commit the project to a GitHub repository (do not include `.env`),
create a Render account, and use **New + → Blueprint** to connect that
repository. It explicitly selects Render's **Free** web plan to avoid paid
instances and billing-card requirements. Render reads `render.yaml`, builds
from `requirements.txt`, and provides a public `onrender.com` URL. The
deployment uses the M-Pesa sandbox. Free services can sleep when idle and take
about a minute to wake; their local filesystem is temporary.

After the first deploy, add the following variables under the service's
**Environment** settings. Use the same values as the local `.env`, but enter
secret values directly in Render; never commit them:

- Daraja sandbox: `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`,
  `MPESA_SHORTCODE`, `MPESA_PASSKEY`, and `MPESA_CALLBACK_URL`.
- Email: `CONTACT_RECIPIENT` and `RESEND_API_KEY`. The Blueprint selects
  `CONTACT_EMAIL_PROVIDER=resend`; `RESEND_FROM` defaults to
  `onboarding@resend.dev`.
- Assistant: `OPENAI_API_KEY`.

On Resend's free onboarding sender, the recipient address must be verified for
your Resend account. For delivery to other recipients, verify a domain in
Resend and set `RESEND_FROM` to an address at that verified domain. Render's
Free plan blocks outbound SMTP on port 587, which is why the deployed service
uses the Resend HTTPS API instead. Local development can continue to use Gmail
SMTP.

The callback must use the Render HTTPS URL and end in
`/api/mpesa/callback`. Save environment changes and trigger a deploy. Check
`/api/health` on the public URL; its configuration flags do not test provider
connectivity, so also try a contact email and an assistant message.

This preview uses SQLite at the app's local path. On hosts with ephemeral
filesystems, sandbox payment records can be lost when the service restarts or
deploys; do not rely on this storage for production payments. A live payment
launch needs persistent storage and a separate production review. The free or
starter service plan can also have different availability and persistence
limits; select a plan appropriate for your testing needs.

## Local setup

1. Create a [Safaricom Daraja 3.0](https://developer.safaricom.co.ke/) account and a
   sandbox app with the M-Pesa Express API.
2. If `.env` does not exist, copy `.env.example` to create it. If `.env` already
   exists, preserve it and add only the missing Daraja variables from
   `.env.example`. Put in the sandbox consumer key, consumer secret, shortcode,
   and passkey from the app. Keep `.env` private.
3. Start an HTTPS tunnel to the local Flask server (port 5000) and set
   `MPESA_CALLBACK_URL` to its public HTTPS URL ending in
   `/api/mpesa/callback`. Daraja cannot call `localhost`.
4. Install dependencies and start the app:

   ```powershell
   .\.venv\Scripts\python.exe -m pip install -r requirements.txt
   .\.venv\Scripts\python.exe app.py
   ```

5. Open `http://127.0.0.1:5000`, select a destination or experience, enter a
   Daraja sandbox test phone number, and choose **Send sandbox prompt**.

## Contact form email

The Contact form sends a message from the Flask server to the configured
`CONTACT_RECIPIENT`. The sender's address is set as Reply-To so you can reply
directly. The website does not save submitted messages. Configure `SMTP_HOST`,
`SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, and `SMTP_FROM` in `.env`.

For Gmail, use `smtp.gmail.com`, port `587`, STARTTLS, and a Google app password
for the sending account; do not use your regular Gmail password. The local
`.env` already has the provided inbox configured as the recipient and suggested
Gmail sender. Add the account's app password to `SMTP_PASSWORD`. For another
mail provider, use its SMTP host and credentials instead. Never commit `.env`.

## AI travel assistant

The assistant appears on every page and sends chat requests to OpenAI from the
Flask server. Set `OPENAI_API_KEY` in `.env`; `OPENAI_MODEL` defaults to
`gpt-4o-mini`. This requires an OpenAI API account with API access and billing;
a ChatGPT subscription alone does not provide an API key. Keep the key
server-side and never add it to browser JavaScript.

Visitors are told that their questions are sent to OpenAI and that the website
does not store chat history. Do not enter private, payment, or other sensitive
information in the assistant. The assistant uses published website information
and should refer visitors to the Contact page when it does not know an answer.

The browser sends the phone number only to this server; it is not saved in the
database or logs. The callback is treated as untrusted notification only. A
payment is marked complete only after the backend checks the checkout ID using
the Daraja STK Push Query API.

## Before any production launch

This code deliberately refuses non-sandbox mode. Production requires a separate
security and operational review, live Daraja credentials, server-side price and
booking records, a durable database, authenticated administration, provider
callback reconciliation, production rate limiting, HTTPS hosting, and payment
failure/refund handling. Do not remove the sandbox guard to go live.
