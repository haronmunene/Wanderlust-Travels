# Wanderlust Travels

A responsive travel website served by Flask, with destination and experience
pages, a sandbox-only M-Pesa checkout flow, contact email delivery, and an
AI travel assistant.

**Public preview:** [wanderlust-travels-1xtb.onrender.com](https://wanderlust-travels-1xtb.onrender.com/)

The site is deployed on Render's Free plan. A free instance may sleep when
idle, causing the first request to take around a minute. M-Pesa, email, and AI
features require provider credentials; the public pages load without them.

## Features

- Responsive home, destination, experience, About Us, Contact, and checkout pages.
- M-Pesa Daraja STK Push and status verification in the Safaricom sandbox only.
  Sandbox requests use a fixed KES 1 test amount; this is not a live payment
  service or a confirmed booking.
- Contact form email sent server-side. Local development supports SMTP; the
  Render Free deployment uses Resend's HTTPS API.
- Site-wide AI travel assistant powered by OpenAI. Chat messages are sent to
  OpenAI and are not stored by this website.

## Run locally

Requires Python 3.10 or later.

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

If `.env` already exists, do not overwrite it. Add only the missing settings
from `.env.example`. Start the Flask development server:

```powershell
python app.py
```

Open <http://127.0.0.1:5000>. Provider-backed features remain unavailable until
their credentials are configured. Run the tests with:

```powershell
python -m unittest -v
```

## Provider configuration

Keep all API keys, passwords, and Daraja credentials in `.env` locally or in
Render's private Environment settings. Never commit `.env` or put secrets in
browser JavaScript.

- **M-Pesa sandbox:** Configure `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`,
  `MPESA_SHORTCODE`, and `MPESA_PASSKEY` from a Daraja sandbox app.
  `MPESA_ENV=sandbox` and the public Render callback are configured in
  `render.yaml`. Local Daraja testing requires a public HTTPS tunnel and a
  callback URL ending in `/api/mpesa/callback`.
- **Contact email:** On Render, set `CONTACT_RECIPIENT` and `RESEND_API_KEY`.
  The Blueprint selects Resend over HTTPS because Render Free blocks outbound
  SMTP on port 587. Resend's onboarding sender may require a verified recipient;
  verify a domain to send from your own address. For local SMTP, set the
  `SMTP_*` settings in `.env`.
- **AI assistant:** Set `OPENAI_API_KEY`. `OPENAI_MODEL` defaults to
  `gpt-4o-mini`; OpenAI API billing is separate from a ChatGPT subscription.

Check `/api/health` on the deployed site for configuration flags. A `true`
flag confirms that the relevant settings are present, not that a provider
request succeeded.

See [PAYMENTS_SETUP.md](PAYMENTS_SETUP.md) for detailed Render, Daraja, email,
and AI setup instructions.

## Deployment

The root `render.yaml` defines the Render Blueprint and free Python web service.
Connect this GitHub repository to Render as a Blueprint to deploy; pushes to
`main` are deployed automatically. Render's Free filesystem is ephemeral, so
local SQLite payment records may be lost on restart or spin-down. Do not use
this preview for production payments.

## Security and production

The application refuses non-sandbox Daraja mode. Do not use the test checkout
for real payments. Production requires a separate review, live payment
credentials and reconciliations, persistent storage, HTTPS hosting, and
operational controls. Contact messages are emailed but not stored by this
website; assistant questions are sent to OpenAI. Visitors should not submit
payment details or other sensitive information through either feature.
