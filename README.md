# PolScience — AI PSIR & GS Answer Evaluation Platform

Built with **Next.js (App Router, TypeScript)**, **Payload CMS**, **PostgreSQL (Neon)**, **Google Gemini AI (`@google/genai`)**, and **Razorpay**.

---

## 1. Setup & Environment Variables

Copy `.env.example` to `.env` (never commit `.env`) and fill in all values:

```env
DATABASE_URI=postgresql://...
PAYLOAD_SECRET=...
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Admin emails allowed into /admin & /api/admin/*
ADMIN_EMAILS=your-admin-email@gmail.com

# Google OAuth
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

# Gemini AI
GEMINI_API_KEY=...
GEMINI_MODEL_PRIMARY=gemini-3.5-flash-lite
GEMINI_MODEL_BACKUP=gemini-3.1-flash-lite
DAILY_REQUEST_LIMIT=450
MAX_FILE_MB=5
MAX_PDF_PAGES=4
FORCE_PRIMARY_FAIL=false
AI_MAX_CONCURRENCY=10

# Razorpay (Test Mode keys during development; Live keys in production)
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...
RAZORPAY_WEBHOOK_SECRET=...
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_...

# Secret for /api/ai-polscience/retry cron
CRON_SECRET=...
```

Install dependencies & run:

```bash
npm install
npm run dev
```

---

## 2. Razorpay Test Keys & Local Webhook Setup (`ngrok`)

1. Log in to [Razorpay Dashboard](https://dashboard.razorpay.com) and turn **Test Mode** ON.
2. Go to **Account & Settings → API Keys → Generate Test Key** (without IP whitelist) and paste `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `NEXT_PUBLIC_RAZORPAY_KEY_ID` into `.env`.
3. To test `/api/razorpay/webhook` locally:
   ```bash
   ngrok http 3000
   ```
   Copy the `https://....ngrok-free.app` URL into Razorpay **Account & Settings → Webhooks → + Add New Webhook**:
   - **URL:** `https://<your-ngrok-domain>/api/razorpay/webhook`
   - **Secret:** Must match `RAZORPAY_WEBHOOK_SECRET` in `.env`
   - **Events:** `payment.captured`, `order.paid`, `payment.failed`

---

## 3. Admin Tools & Student Evaluation Export

- **Payload Admin (`/admin`):**
  - Manage `AnswerTopics`, `AnswerQuestions` (private `modelAnswer`, `markingScheme`, `topperScript`), `DailySchedule`, `Packs`, `UserPacks` (auto-logs `grantedBy` on manual admin grants), `Orders`, and `AnswerSubmissions`.
- **Student Evaluation CSV Export (Admin-only, real evaluation data only):**
  - All evaluations: `GET /api/admin/submissions/export`
  - Manual review requested only: `GET /api/admin/submissions/export?manualReviewOnly=true`
  - Single student: `GET /api/admin/submissions/export?userId=<id>`
- **Dev-only Stress Test Console (`/admin-test`):**
  - Disabled automatically when `NODE_ENV === "production"`.
  - Shows today's Pacific-time Gemini request count, last 20 submissions, CSV export buttons, and a **Send 10 Test Submissions at Once** button.

---

## 4. Production QA Checklist

Test every scenario below before switching to live keys:

- [ ] **Buy a pack:** Complete Razorpay test checkout (`success@razorpay` or Netbanking Success) and confirm `Orders` becomes `paid`, `UserPacks` is created, and remaining questions update in `/ai-polscience` and `/profile`.
- [ ] **Bad signature:** Send an invalid `razorpay_signature` to `POST /api/packs/verify` → returns `400`, marks `Order` `failed`, creates no `UserPack`.
- [ ] **Webhook-only activation:** Close the browser before `verify` runs after payment; let Razorpay webhook hit `/api/razorpay/webhook` → `UserPack` is still activated.
- [ ] **Double webhook / verify + webhook race:** Replay the same `payment.captured` webhook twice → only **1** `UserPack` is created (idempotent).
- [ ] **Two simultaneous submissions on the last question:** Submit 2 requests concurrently with `questionsRemaining = 1` → only **1** succeeds and deducts the credit; the other fails without negative balance.
- [ ] **Failed evaluation (no deduction):** Force all models to fail → submission is `failed`, `questionsRemaining` is unchanged.
- [ ] **Expired pack:** Set `expiresAt` in the past → `POST /api/ai-polscience/evaluate` returns `402` (`"No active pack"`) and opens the pricing modal.
- [ ] **No pack:** Test with a fresh student → returns `402` and opens the pricing modal; programme-specific packs (`pay_per_question` vs `daily_programme`) are enforced per programme.
- [ ] **Fallback (`FORCE_PRIMARY_FAIL=true`):** Set `FORCE_PRIMARY_FAIL=true` → evaluation succeeds using `GEMINI_MODEL_BACKUP` (`modelUsed` logs backup model).
- [ ] **Blurry image:** Upload an unreadable photo → Gemini reports unreadable handwriting instead of inventing content.
- [ ] **Typed answer:** Submit typed answer → evaluates strictly against `modelAnswer` & `markingScheme`, and `"Request manual review"` flags `manualReviewRequested`.
- [ ] **Daily date with no schedule:** Verify date stepper only moves across available schedules up to today (`Asia/Kolkata`) and hides future dates.
- [ ] **File too big or wrong type:** Upload `> MAX_FILE_MB`, `> MAX_PDF_PAGES`, or `.txt`/`.docx` → rejected cleanly with plain-English error in the red error box.
