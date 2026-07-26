# WiredIn Telegram Bot

## How it works
Send a PDF to @wiredindb with this caption format:
```
#jkssb
JKSSB Patwari Previous Paper 2023
```
Bot auto-adds it to WiredIn Firebase!

## Section hashtags
- `#jkssb` → JKSSB Exams
- `#academic` → Academic
- `#pchelp` → PC / Laptop Help
- `#others` → Other Sections

## Deploy on Railway (free)

1. Go to railway.app → Sign up free with GitHub
2. Click "New Project" → "Deploy from GitHub repo"
3. Upload this folder to a GitHub repo first, then connect
4. Add these Environment Variables in Railway:
   - `BOT_TOKEN` = 8942237353:AAHgPDuc5kP3V954xlIBKA_yiPt6sazh0A0
   - `FIREBASE_SERVICE_ACCOUNT` = (paste your Firebase service account JSON — see below)

## Get Firebase Service Account
1. Go to Firebase Console → Project Settings
2. Click "Service accounts" tab
3. Click "Generate new private key"
4. Download the JSON file
5. Copy ALL the contents and paste as FIREBASE_SERVICE_ACCOUNT env variable in Railway

## That's it!
Bot runs 24/7 for free on Railway.
