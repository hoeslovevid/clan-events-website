# Fashion Frame Event — Submission Website

A small website for your Warframe clan’s Fashion Frame event. Users submit their look via a form; submissions are sent as a **Discord embed** (with images) to a channel of your choice.

## Features

- **Required fields:** In-Game Name, Discord username, Warframe used, fashion images (1–5), Arsenal screenshot
- **Optional:** Story / description for the submission
- **Discord:** Each submission is posted as an embed in your Discord channel, with all images attached
- **Validation:** Client- and server-side checks; images limited to PNG, JPG, WEBP, GIF (max 10 MB each)

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Discord webhook

1. In Discord, open the **server** and the **channel** where you want submissions to appear.
2. Go to **Channel settings** (gear icon) → **Integrations** → **Webhooks**.
3. Click **New Webhook**, name it (e.g. “Fashion Frame Submissions”), choose the channel.
4. Click **Copy Webhook URL**.

### 3. Configure the app

1. Copy the example env file:
   ```bash
   copy .env.example .env
   ```
   (On Mac/Linux: `cp .env.example .env`)

2. Open `.env` and set your webhook URL:
   ```
   DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/YOUR_ID/YOUR_TOKEN
   ```

**Important:** Keep `.env` private. Do not commit it or share the webhook URL.

### 4. Run the server

```bash
npm start
```

Open **http://localhost:3000** in your browser. Submit a test entry and confirm it appears in your Discord channel.

## Project structure

- `index.html` — Form page (Identity, Warframe, Fashion shots, Arsenal, optional Story)
- `styles.css` — Styling (Warframe-style theme)
- `script.js` — Form validation and submit logic
- `server.js` — Express server; receives form + files, sends embed + attachments to Discord

## Optional

- **Port:** Set `PORT=8080` (or another port) in `.env` if you don’t want to use 3000.
- **Deploy:** You can host this on a VPS or a Node-friendly host (e.g. Railway, Render). Set `DISCORD_WEBHOOK_URL` and `PORT` in the host’s environment.

Good luck with your Fashion Frame event, Tenno.
