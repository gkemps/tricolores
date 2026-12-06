# Research: Low-Cost Transactional Email Providers for Tricolores

- **Issue:** [gkemps/tricolores#3](https://github.com/gkemps/tricolores/issues/3)
- **Date:** 2026-12-06
- **Scope:** Select a transactional email provider (HTTP API or SMTP) for a Python/FastAPI backend serving a small (~15–30 `Deelnemer`) `Poule` at €0/month (or minimal cost) with reliable NL/EU deliverability.

---

## 1. Workload & Volume Profile

Tricolores tracks matches of Willem II, Ajax, and PSV (league + KNVB Beker + UEFA competitions) for ~15–30 `Deelnemer`s and sends four categories of transactional email:

| Email Type | Trigger / Frequency | Est. Monthly Volume (15–30 `Deelnemer`s) | Peak Single-Day Burst |
| --- | --- | --- | --- |
| **Email OTP login codes** | On-demand login (~2–4×/mo per `Deelnemer`) | 30–120 | 15–40 (matchday / season kickoff) |
| **24h scheduled reminders** | Unsubmitted predictions (~10–15 match windows/mo, ~60–80% unsubmitted) | 120–360 | 30–90 (if 3 clubs play same weekend & sent per match) |
| **2h scheduled reminders** | Remaining stragglers (~20–40% of `Deelnemer`s) | 40–180 | 10–35 |
| **Admin extra reminders & "porren"** | Manual nudges | 10–60 | 5–30 |
| **Total** | | **~200–720 / month** (busy cup/UEFA month: up to ~900) | **~60–120+ / day** (or **~35–60/day** if reminders are coalesced per matchday) |

**Key sizing takeaways:**
1. **A 100 emails/month free cap (Postmark)** is far too small.
2. **A 500 emails/month hard-pause cap (MailerSend Free)** is too tight for 30 `Deelnemer`s in busy months — hitting the cap mid-month would block OTP logins.
3. **A 100 emails/day hard cap (Resend Free, Mailgun Free)** is workable *only if* 24h/2h reminders are coalesced per matchday/round rather than sent as separate emails per club fixture on overlapping Sundays.
4. **Summer off-season gap (~75–85 days, late May to mid-August)** matters for providers with API key inactivity rules (notably Brevo's 90-day inactivity deactivation).

---

## 2. Side-by-Side Comparison

All figures verified against official vendor documentation and pricing pages as of 2026-12-06.

| Provider | Free Tier / Entry Cost | Daily / Monthly Cap | Overages / Paid Jump | Custom Domain & DNS | Python / FastAPI Integration | EU Residency & NL Deliverability | Operational Friction |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Brevo** | **€0/mo forever** (no CC) | **300/day** (~9,000/mo) | Hard daily cap on Free; paid Starter **€7/mo** (5k/mo) | Required for good deliverability: Brevo TXT + DKIM (1 TXT or 2 CNAME) + DMARC TXT (auto or manual) | Official `brevo` SDK or 10-line `httpx` POST to `/v3/smtp/email`; SMTP relay | **EU company (Paris, FR)**, GDPR-native, strong EU/NL deliverability | Low setup; **gotcha:** API keys deactivate after **90 days of inactivity**; marketing-heavy UI |
| **Scaleway TEM** | **€0 for 300/mo**, then **€0.25 / 1,000** (CC required) | **No daily cap** (default 10,000/mo quota) | Pure PAYG: 600–900/mo costs **€0.08–€0.15/mo** | Required: SPF (`include:_spf.tem.scaleway.com`) + DKIM TXT + DMARC TXT + MX (`blackhole.tem.scaleway.com.` if none) | Clean REST API (`v1alpha1`, `X-Auth-Token`, easy with `httpx`) + SMTP (465/587); note: subject ≥ 10 chars | **Best EU sovereignty**: Paris (`fr-par`) only, FR company (no US CLOUD Act), zero non-EU sub-processors, no tracking pixels | Requires Scaleway account + validated payment method + IAM key; clean, minimal TEM console |
| **Resend** | **$0/mo forever** (no CC) | **100/day** & **3,000/mo** | Hard cap on Free; paid Pro **$20/mo** (50k/mo) | Required (3 domains on Free): SPF + DKIM (TXT/MX or CNAME) + DMARC | **Best DX**: official `resend` SDK with native `send_async` (`httpx`), typed params, idempotency keys, `scheduled_at` | Sends from **Ireland (`eu-west-1`)** for low NL latency, **but all account/log data stored in US** (GDPR DPA/SCCs) | Very low setup friction, 30-day log retention; **risk:** 100/day hard cap on peak matchdays + $20/mo cliff |
| **Mailgun** | **$0/mo forever** (no CC) | **100/day** (~3,000/mo) | Hard cap on Free; paid Basic **$15/mo** (10k/mo) | Required (1 custom domain on Free): SPF TXT + DKIM TXT + CNAME + MX | Simple `multipart/form-data` REST API (`httpx` + Basic Auth) + SMTP relay | **Dedicated EU region** (`api.eu.mailgun.net`) keeps data & sending in EU | Low setup, **but** 100/day cap + only **1-day log retention** on Free (poor debugging) + $15/mo cliff |
| **MailerSend** | **$0/mo** (CC/PayPal required to exit 100/mo Sandbox) | **500/mo** & **100 API req/day** | Hard pause on Free; paid Hobby **$7/mo** (5k/mo) | Required (1 domain on Free): SPF + two 2048-bit DKIM CNAMEs + Return-Path CNAME | Official Python SDK + REST API (`/v1/email`) + SMTP relay; `send_at` up to 72h | EU-rooted (Irish GDPR rep MailerLite Ltd; US entity MailerSend, Inc. with DPA/SCCs) | **High friction for Free**: CC verification + approval required, 1-day activity retention, 500/mo hard pause too tight for 30 `Deelnemer`s |
| **Postmark** | **$0/mo** Developer plan (no CC) | **100/mo** (no daily limit) | Hard cap on Free; paid Basic **$15/mo** (10k/mo) | Required: DKIM + Return-Path CNAME (+ SPF/DMARC) | New official async `postmark-python` SDK (`async with ServerClient`) + REST + SMTP | **US-only data centers** (Chicago/Deft + AWS US; no EU server plans; GDPR DPA/SCCs); top-tier deliverability & 45-day retention | **Not viable at €0/mo** (100/mo cap too small); manual account approval; $15/mo entry |
| **Amazon SES** | **3,000/mo free for 12 mo** (AWS Free Tier), then **$0.10–$0.16 / 1,000** | Pay-as-you-go after sandbox exit | Pure PAYG: 900/mo costs **$0.09–$0.14/mo** (no monthly minimum) | Required: Easy DKIM (3 CNAMEs) + custom MAIL FROM (MX + SPF) for DMARC alignment | `boto3` (sync — wrap with `asyncio.to_thread` or `aioboto3`) or SMTP (`aiosmtplib`) | Full EU regions (**`eu-west-1` Ireland**, **`eu-central-1` Frankfurt**) | **Highest friction**: AWS account + CC + IAM + **manual sandbox exit review (up to 96h)** + DIY bounce/complaint & log pipeline |

---

## 3. Detailed Provider Findings (Primary Sources)

### 3.1 Brevo
- **Pricing & limits:** Free plan is free forever with no credit card required and includes **300 emails/day** (~9,000/month). Paid plans start at **€7/month** (€76/year) for Starter (from 5,000 emails/month) ([Brevo Pricing](https://www.brevo.com/pricing/), [Brevo Pricing Markdown](https://brevo.com/pricing.md), [Brevo Feature Comparison](https://www.brevo.com/pricing/see-all-features/)).
- **Domain & DNS:** Custom domain authentication uses a Brevo TXT verification code, DKIM (1 TXT or 2 CNAME records), and a DMARC TXT record; supports automatic registrar authentication or manual DNS setup ([Authenticate your domain with Brevo](https://help.brevo.com/hc/en-us/articles/12163873383186-Authenticate-your-domain-with-Brevo-Brevo-code-DKIM-DMARC)).
- **Python/FastAPI:** Official `brevo` Python SDK (`client.transactional_emails.send_transac_email(...)`) or direct async `httpx` POST to `https://api.brevo.com/v3/smtp/email` with `api-key` header; SMTP relay also supported ([Brevo Transactional Email API](https://developers.brevo.com/docs/send-a-transactional-email)).
- **EU/GDPR:** Parent company is Brevo SAS (Paris, France), GDPR-compliant ([Brevo Privacy Policy](https://www.brevo.com/legal/privacypolicy/), [Brevo GDPR](https://www.brevo.com/company/gdpr/)).
- **Operational gotcha:** Even when an API key is created with "no expiration", Brevo **automatically deactivates any API key that has not made a successful API call in 90 days** (with email warnings 7 days before and on the day) ([Create and manage your API keys](https://help.brevo.com/hc/en-us/articles/209467485-Create-and-manage-your-API-keys)). For a seasonal football `Poule` with a ~75–85 day summer break, this requires a lightweight scheduled heartbeat or pre-season check.

### 3.2 Scaleway TEM (Transactional Email)
- **Pricing & limits:** Essential plan includes **300 free emails/month**, then pure pay-as-you-go at **€0.25 per 1,000 additional emails** (billed only for excess above 300). No hourly quota (removed Dec 2023) and no daily cap; default monthly quota is 10,000 emails/month ([Scaleway TEM Concepts](https://raw.githubusercontent.com/scaleway/docs-content/main/pages/transactional-email/concepts.mdx), [Scaleway TEM FAQ](https://raw.githubusercontent.com/scaleway/docs-content/main/pages/transactional-email/faq.mdx), [Scaleway TEM Capabilities & Limits](https://raw.githubusercontent.com/scaleway/docs-content/main/pages/transactional-email/reference-content/tem-capabilities-and-limits.mdx)).
- **Domain & DNS:** Requires SPF (`v=spf1 include:_spf.tem.scaleway.com -all`), DKIM (TXT), DMARC (TXT), and recommends an MX record (Scaleway provides `blackhole.tem.scaleway.com.` if the sending subdomain has no inbound mail server) ([Scaleway Authenticate Domain](https://raw.githubusercontent.com/scaleway/docs-content/main/pages/transactional-email/how-to/authenticate-domain.mdx)).
- **Python/FastAPI:** Straightforward JSON REST API (`POST https://api.scaleway.com/transactional-email/v1alpha1/regions/fr-par/emails` with `X-Auth-Token` header) ideal for `httpx.AsyncClient`, plus SMTP (TLS on 465/2465, STARTTLS on 587). Note: API requires subjects of at least 10 characters and caps API message size at 2 MB (50 MB via SMTP) ([Send emails with API](https://raw.githubusercontent.com/scaleway/docs-content/main/pages/transactional-email/api-cli/send-emails-with-api.mdx)).
- **EU/GDPR:** Strongest European data sovereignty in this comparison — **Paris (`fr-par`) only**, French company not subject to the US CLOUD Act, zero non-EU sub-processors, email body deleted immediately upon delivery, and **no tracking pixels or link rewriting** ([Scaleway TEM Data Privacy](https://raw.githubusercontent.com/scaleway/docs-content/main/pages/transactional-email/reference-content/data-privacy.mdx)).

### 3.3 Resend
- **Pricing & limits:** Free plan is **$0/month** with **3,000 emails/month**, **100 emails/day** hard cap, no overages, 3 custom domains, and 30-day data retention. Paid Pro starts at **$20/month** (50,000 emails/month) ([Resend Pricing](https://resend.com/pricing)).
- **Domain & DNS:** Requires a verified domain you own (`onboarding@resend.dev` is test-only); configures DKIM + SPF (`TXT` + `MX` or `CNAME`) and optional DMARC; subdomain strongly recommended ([Add and verify a domain](https://resend.com/docs/add-a-domain.md)).
- **Python/FastAPI:** Best-in-class Python SDK (`pip install resend[async]`) with native `await resend.Emails.send_async(params, options)` backed by `httpx`, idempotency keys (24h window), and `scheduled_at` up to 30 days ([Send emails with Python](https://resend.com/docs/send-with-python)).
- **EU/GDPR:** Supports sending from **Ireland (`eu-west-1`)** for fast NL delivery, **however** Resend explicitly documents that *all account data, email metadata, logs, and API records are stored in the United States regardless of the sending region* ([Choosing a Region](https://resend.com/docs/dashboard/domains/regions)).

### 3.4 Mailgun
- **Pricing & limits:** Free plan requires no credit card and offers **100 emails/day** (~3,000/month), 1 custom domain, and **1-day log retention**. Paid Basic starts at **$15/month** (10,000 emails/month) ([Mailgun Pricing](https://www.mailgun.com/pricing/), [What does the Free plan offer?](https://help.mailgun.com/hc/en-us/articles/203068914-What-does-the-Free-plan-offer)).
- **Domain & DNS:** Requires SPF (`v=spf1 include:mailgun.org ~all`), DKIM TXT, tracking CNAME, and MX records; sandbox domain is restricted to pre-verified authorized recipients ([Mailgun Domain Verification](https://documentation.mailgun.com/docs/mailgun/user-manual/domains/domains-verify), [Mailgun Quickstart](https://documentation.mailgun.com/docs/mailgun/quickstart)).
- **Python/FastAPI:** Simple `multipart/form-data` POST to `/v3/{domain}/messages` with HTTP Basic Auth (`api:<key>`), trivial with `httpx.AsyncClient` ([Mailgun Send API](https://documentation.mailgun.com/docs/mailgun/api-reference/send/mailgun/messages/post-v3--domain-name--messages)).
- **EU/GDPR:** Supports EU-hosted domains so processing and data stay in the EU ([Mailgun Pricing](https://www.mailgun.com/pricing/)).
- **Trade-offs:** 1-day log retention on Free makes debugging missed matchday reminders painful, and the 100/day cap carries the same peak-Sunday risk as Resend.

### 3.5 MailerSend
- **Pricing & limits:** Without a payment method, accounts stay in **Sandbox mode** (100 emails/month, max 2 recipients until approved). Adding a credit card/PayPal unlocks the 14-day Professional trial and then drops to the **Free plan**: **500 emails/month**, **100 API requests/day**, **no overages** (sending pauses until next 30-day cycle), 1 domain, 1-day activity retention. Paid Hobby is **$7/month** ($5.60/month yearly) for 5,000 emails/month ([MailerSend Pricing](https://www.mailersend.com/pricing), [Plans, features and limits](https://www.mailersend.com/help/plans-features-and-limits), [Sandbox mode & Professional trial](https://www.mailersend.com/help/sandbox-mode-and-the-professional-trial)).
- **Domain & DNS:** SPF + two 2048-bit DKIM CNAMEs (`ms1`/`ms2`) + Return-Path CNAME ([Verify and authenticate a sending domain](https://www.mailersend.com/help/how-to-verify-and-authenticate-a-sending-domain)).
- **EU/GDPR:** MailerSend, Inc. (US) with EU GDPR representative MailerLite Limited (Dublin, Ireland) and SCCs ([MailerSend DPA](https://www.mailersend.com/legal/data-processing-addendum)).
- **Trade-offs:** The 500/month hard pause + credit card requirement + approval step make it strictly worse than Brevo, Scaleway TEM, and Resend for Tricolores.

### 3.6 Postmark
- **Pricing & limits:** Free Developer plan is **$0/month** forever with **100 emails/month** and no overages. Paid Basic starts at **$15/month** (10,000 emails/month) with 45-day full message retention ([Postmark Pricing](https://postmarkapp.com/pricing)).
- **Python/FastAPI:** Official fully async Python SDK (`postmark-python`, Python 3.10+) ([Official Postmark libraries](https://postmarkapp.com/developer/integration/official-libraries)).
- **EU/GDPR:** Primary servers are **US-only** (Chicago/Deft + AWS US); Postmark explicitly states it has no plans to add EU servers and relies on GDPR DPA + SCCs ([Postmark EU Data Protection](https://postmarkapp.com/eu-privacy)).
- **Trade-offs:** Gold-standard transactional deliverability, but 100 emails/month cannot cover 15–30 `Deelnemer`s, making it a €14+/month option rather than a €0/month option.

### 3.7 Amazon SES
- **Pricing & limits:** AWS Free Tier includes **3,000 message charges/month for the first 12 months** (plus new AWS accounts get up to $200 Free Tier credits valid 6–12 months). Beyond Free Tier, pure pay-as-you-go at **$0.10 per 1,000 emails** (à la carte) or **$0.16 per 1,000 emails** (Essentials plan, default for new accounts from July 21, 2026) — roughly **$0.09–$0.14/month** for Tricolores ([Amazon SES Pricing](https://aws.amazon.com/ses/pricing/), [Amazon SES FAQs](https://aws.amazon.com/ses/faqs/)).
- **Operational friction:** All new accounts start in the **SES sandbox** (verified recipients only, 200/day, 1/sec) and require submitting a **production access review** (up to 96 hours) with a website URL and bounce/complaint handling process ([Moving out of the Amazon SES sandbox](https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html)). No turnkey sent-email log UI without configuring SNS/EventBridge/VDM.

---

## 4. Recommendation

### Primary Pick (Strict €0/month, Zero Credit Card): **Brevo Free**
- **300 emails/day (~9,000/month)** comfortably absorbs peak matchdays (OTP bursts + 24h/2h reminders + admin reminders + "porren") without needing strict per-day throttling.
- **No credit card required**, French/EU company, GDPR-native, and trivial FastAPI integration via `httpx.AsyncClient` against `POST https://api.brevo.com/v3/smtp/email`.
- **Mitigation required:** Add a monthly keep-alive check (e.g., `GET /v3/account` or a monthly admin test ping) so Brevo's **90-day API key inactivity rule** does not deactivate the key during the Eredivisie/KKD summer break.

### Co-Top Alternative (Best EU Sovereignty & Near-€0 PAYG, No Daily Cap): **Scaleway TEM (Essential)**
- If having a credit card on file is acceptable and **€0.00–€0.15/month (~€1/year)** fits the budget, Scaleway TEM is the cleanest, lowest-noise, **100% EU-sovereign** transactional email API (Paris `fr-par`, no US CLOUD Act, no tracking pixels, immediate body deletion, no daily cap, no 90-day key deactivation).

### Runner-Up (Best Developer Experience, If Reminders Are Coalesced): **Resend Free**
- Choose Resend if you value the polished `resend` async Python SDK and 30-day log UI **and** you design reminder jobs to coalesce multiple same-day matches into a single email per `Deelnemer` (keeping daily volume safely under the **100 emails/day** hard cap), and US metadata storage is acceptable.

### Avoid for Tricolores
- **Postmark** (100/mo free cap is too small; $15/mo paid floor), **MailerSend** (500/mo hard pause + CC required), **Mailgun** (100/day cap + 1-day logs), **Amazon SES** (disproportionate AWS/IAM/sandbox-exit overhead for <1,000 emails/month unless already running on AWS).

---

## 5. FastAPI Implementation & Deliverability Checklist

1. **Abstract behind a thin `EmailSender` Protocol:** Use `httpx.AsyncClient` directly against the provider's single JSON send endpoint (no heavy SDK lock-in) so swapping between Brevo, Scaleway TEM, and Resend is a one-file adapter change.
2. **Use a dedicated sending subdomain:** e.g. `mail.tricolores.<tld>` with **SPF**, **DKIM**, and **DMARC** (`v=DMARC1; p=none;` initially, then `p=quarantine;`) to protect root domain reputation and maximize inbox placement at Dutch ISPs (Gmail, Outlook/Hotmail, Ziggo, KPN, XS4ALL).
3. **Disable open/click tracking on OTP emails:** Link rewriting and tracking pixels hurt deliverability and delay/break security-sensitive OTP messages.
4. **Coalesce matchday reminders:** Batch 24h/2h reminders per `Deelnemer` per reminder window (e.g., listing all unpredicted Willem II/Ajax/PSV matches in the next 24h in one email) to reduce inbox fatigue and keep daily volume low regardless of provider.
5. **Handle bounces & idempotency:** Store send records locally (with idempotency keys per `(deelnemer_id, reminder_window)`), so scheduler retries never spam a `Deelnemer`.
