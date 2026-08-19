# Vrynt Dialer V2

Modern browser dialer with proper login, call history, and contacts.

## What's new vs V1

- Real login system (bcrypt-hashed passwords, JWT sessions)
- Per-user call history stored in Supabase
- Saved contacts with quick-dial
- Copy-paste any phone number format (auto-cleans)
- Redesigned UI with animations
- Every call logged: number, timestamp, duration, status

## Setup (one time, ~15 min)

### 1. Set up Supabase

1. Go to https://supabase.com and sign in (you already have this)
2. Create a new project (or use an existing one)
3. Wait for it to provision (~1 min)
4. Once ready, click **SQL Editor** in the left sidebar
5. Click **New query**
6. Open `setup.sql` from this project, copy the whole thing, paste into the editor
7. Click **Run** (or Ctrl+Enter)
8. You should see "Success. No rows returned."

### 2. Get your Supabase credentials

Still in Supabase:

1. Click **Project Settings** (gear icon, bottom-left)
2. Click **API** in the sidebar
3. Copy two values (keep this tab open):
   - **Project URL** — under "Project URL" (e.g. `https://xxxxx.supabase.co`)
   - **service_role secret** — under "Project API keys" → click "Reveal" on the `service_role` row. **Keep this secret** — it bypasses row-level security.

### 3. Push this project to your existing GitHub repo

From your terminal, in the V2 folder:

```
cd C:\Users\DELL\Documents\vrynt-dialer-v2
git init
git add .
git commit -m "v2 with auth and history"
git branch -M main
git remote add origin https://github.com/tahamtnb/vrynt-dialer-v2.git
git push -u origin main
```

(Create a new empty repo on GitHub called `vrynt-dialer-v2` first if you haven't.)

### 4. Deploy to Vercel

Since you had issues with the Hobby-plan commit author check on V1, use the CLI:

```
cd C:\Users\DELL\Documents\vrynt-dialer-v2
vercel --prod
```

Answer prompts:
- Set up and deploy? **Y**
- Which scope? *(your account)*
- Link to existing project? **N** (new project)
- Project name? `vrynt-dialer-v2`
- Directory? **./** (press enter)
- Override settings? **N**

You'll get a URL like `https://vrynt-dialer-v2.vercel.app`.

### 5. Add environment variables in Vercel

Go to your project → **Settings** → **Environment Variables**. Add all 8:

| Name | Value |
|---|---|
| `TWILIO_ACCOUNT_SID` | Your `AC...` SID from Twilio |
| `TWILIO_API_KEY` | Your `SK...` API Key SID |
| `TWILIO_API_SECRET` | The Secret from that API Key |
| `TWIML_APP_SID` | Your `AP...` TwiML App SID |
| `TWILIO_CALLER_ID` | Your Twilio number, e.g. `+13125551234` |
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_SERVICE_KEY` | The service_role secret |
| `JWT_SECRET` | Any long random string (32+ chars) — e.g. mash your keyboard |
| `SETUP_TOKEN` | Any short password only you know — needed to create user accounts, removed later |

For `JWT_SECRET`, generate a random string. Anything works — e.g. `jK9mP2xQ7vN4bL8zR5wT3yF6hC1sD0aE`. Just needs to be long.

For `SETUP_TOKEN`, pick something like `let-me-in-2026`. You'll only use it once.

### 6. Update your TwiML App voice URL

Since we're using a new URL, update Twilio:

1. Go to https://console.twilio.com/us1/develop/voice/manage/twiml-apps
2. Click your existing "Vrynt Dialer" TwiML App
3. Change the **Voice Request URL** to:
   ```
   https://vrynt-dialer-v2.vercel.app/api/voice
   ```
   (Use your actual new V2 Vercel URL)
4. Save

### 7. Redeploy so env vars take effect

```
vercel --prod
```

### 8. Create user accounts

Open `https://vrynt-dialer-v2.vercel.app/setup` in your browser.

For each person (you + Taha):

1. Paste your `SETUP_TOKEN` in the token field
2. Enter username (e.g. `hamza`, `taha`)
3. Enter display name (e.g. `Hamza`, `Taha`)
4. Set a password (min 8 chars)
5. Click Create User

You'll see "Created user: hamza".

### 9. Disable the setup endpoint

Once you've made all the accounts you need:

1. Go to Vercel → Settings → Environment Variables
2. **Delete** the `SETUP_TOKEN` variable
3. Redeploy: `vercel --prod`

Now `/api/setup` returns "disabled" for anyone who hits it. No one can create new accounts.

### 10. Log in and dial

Go to `https://vrynt-dialer-v2.vercel.app`. Log in. Dial.

## How to use

- **Type or paste** any phone number format — the app strips out spaces, dashes, parens
- **Keyboard**: 0-9, *, #, +, Backspace, Enter to call, Escape to hang up
- **Recent Calls tab**: click a number to load it into the dialer, or hit the phone icon to redial immediately
- **Contacts tab**: click Add Contact → save frequently-called numbers → one-click dial
- **Hold 0** on the keypad to type +

## Security notes

- Passwords are bcrypt-hashed (industry standard) before storage
- Sessions use JWT tokens signed with your `JWT_SECRET`
- All API endpoints except `/api/login` require a valid token
- Your Twilio credentials never touch the browser
- Each user only sees their own call history and contacts
- The `service_role` Supabase key stays server-side (Vercel env var)

## Adding more users later

If you need to create another account after removing `SETUP_TOKEN`:

1. Re-add `SETUP_TOKEN` in Vercel env vars (any value)
2. Redeploy
3. Go to `/setup`, create the user
4. Remove `SETUP_TOKEN` again, redeploy

## Costs

- Vercel: free forever on Hobby tier for this level of traffic
- Supabase: free tier fits 100+ users and thousands of calls
- Twilio: pay per minute (~$0.014/min US) + ~$1.15/mo per number
