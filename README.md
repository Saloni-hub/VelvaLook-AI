# VelvaLook AI

An AI-powered beauty platform where users can virtually try hairstyles, makeup, and bridal looks before visiting a salon. Available as **web** (Next.js) and **mobile** (React Native / Expo).

> **App name:** VelvaLook AI — chosen to be unique on Google Play (not used by existing Glamora/Glamore apps).

## Platforms

| Platform | Tech | Folder |
|----------|------|--------|
| Web | Next.js 16 + Tailwind | `/` (root) |
| Android (Play Store) | React Native + Expo | `/mobile` |
| Shared data & types | TypeScript | `/shared` |

The mobile app uses the same Next.js API backend as the web app.

## Features

- Virtual Try-On Studio with photo upload and AI analysis
- Personalized hairstyle, makeup, and bridal recommendations (GPT-4o)
- Face-preserving look previews (GPT Image edit)
- Salon professional browsing and booking

## Quick Start — Web

```bash
npm install
cp .env.example .env.local
# Add OPENAI_API_KEY to .env.local

npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Quick Start — Mobile

```bash
cd mobile
npm install
cp .env.example .env
```

Set `EXPO_PUBLIC_API_URL` in `mobile/.env` to your running web API:

| Device | API URL |
|--------|---------|
| Android emulator | `http://10.0.2.2:3000` |
| Physical phone (same Wi‑Fi) | `http://YOUR_PC_IP:3000` |
| Production | `https://your-deployed-web-url.vercel.app` |

Start the web API first (`npm run dev` in project root), then:

```bash
cd mobile
npm start
```

Scan the QR code with **Expo Go** on your phone, or press `a` for Android emulator.

## Deploy Web (required for mobile production)

Deploy the Next.js app so the mobile app can reach the API:

```bash
# Example: Vercel
npx vercel
```

Set `OPENAI_API_KEY` in your hosting provider. Then set `EXPO_PUBLIC_API_URL` in mobile to the deployed URL.

## Publish to Google Play Store

1. Create a free [Expo](https://expo.dev) account
2. Install EAS CLI: `npm install -g eas-cli`
3. From `mobile/`:

```bash
cd mobile
eas login
eas build:configure
eas build --platform android --profile production
```

4. After the build completes, submit to Play Store:

```bash
eas submit --platform android --profile production
```

You will need a [Google Play Console](https://play.google.com/console) developer account ($25 one-time fee).

**Play Store listing name:** VelvaLook AI  
**Android package name:** `com.velvalook.ai`

## Push to GitHub

```bash
git add .
git commit -m "Rebrand to VelvaLook AI — web and mobile app"
git remote add origin https://github.com/YOUR_USERNAME/velvalook-ai.git
git push -u origin master
```

Users can clone the repo and run either:
- **Web:** `npm install && npm run dev`
- **Mobile:** `cd mobile && npm install && npm start`

## Project Structure

```
velvalook-ai/
├── src/                 # Next.js web app
│   ├── app/             # Pages + API routes
│   └── components/
├── mobile/              # Expo React Native app
│   ├── app/(tabs)/      # Home, Studio, Salons screens
│   └── lib/             # API client, theme
├── shared/              # Shared types, looks, salon data
└── README.md
```

## API Routes (Web backend)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/analyze` | POST | GPT-4o Vision photo analysis |
| `/api/recommend` | POST | Personalized style recommendations |
| `/api/generate-preview` | POST | Face-preserving look preview |
| `/api/book` | POST | Salon booking |

## Environment Variables

### Web (`.env.local`)

| Variable | Required | Description |
|----------|----------|-------------|
| `OPENAI_API_KEY` | Yes | OpenAI API key |

### Mobile (`mobile/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `EXPO_PUBLIC_API_URL` | Yes | Deployed or local Next.js API URL |

## Scripts

```bash
# Web
npm run dev
npm run build
npm run start

# Mobile (from mobile/)
npm start
npm run android
npm run build:android      # Play Store AAB via EAS
npm run submit:android     # Submit to Play Store
```

## License

Private — VelvaLook AI
