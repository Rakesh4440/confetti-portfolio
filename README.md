# Confetti

An anonymous confession platform for college campuses. Users post confessions (optionally addressed to someone, without revealing who sent them), and others can like, comment and reply. A real-time leaderboard shows the most-liked posts and the most active users.

**Live demo:** _coming soon_ · **API:** _coming soon_

> Hosted on free plans: the API sleeps when idle, so the first request after a while can take 30–60 seconds.

## Screenshots

![Home (dark)](https://i.ibb.co/j42hnh2/homedarkfull.png)
![Home (light)](https://i.ibb.co/TbXY285/homelight.png)
![Mobile home](https://i.ibb.co/Pc4wVW5/mobile-Home.png)
![Profile](https://i.ibb.co/1fkrHLg/myprofile.png)
![Notifications](https://i.ibb.co/kKLKGwf/notif.png)

## Features

- Sign-up with email OTP verification, login, and forgot/reset password (JWT auth)
- Create, edit and delete posts with Markdown formatting and image uploads (Cloudinary)
- Likes, comments and nested replies
- Real-time leaderboard and notifications (Firestore + Firebase Cloud Messaging)
- Response caching with Redis, falling back to an in-memory cache when Redis isn't configured
- Light and dark themes, responsive layout

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React, Redux Toolkit, Tailwind CSS, Flowbite, MUI, Framer Motion |
| Backend | Node.js, Express, Mongoose, JWT, Nodemailer |
| Data | MongoDB Atlas, Firebase Firestore, Redis (optional) |
| Media | Cloudinary |
| Hosting | Vercel (frontend), Render (backend), Brevo SMTP (email) |

## Architecture

```
React app (Vercel) ──REST /api/v1──▶ Express API (Render) ──▶ MongoDB Atlas
        │                                   ├──▶ Cloudinary (media)
        │                                   ├──▶ Redis / in-memory cache
        │                                   ├──▶ Brevo SMTP (OTP emails)
        └──── Firestore / FCM ◀─────────────┴──▶ Firebase Admin (live stats, push)
```

API routes are mounted under `/api/v1`: `auth`, `post`, `like`, `comment`, `reply`, `feedback`, `notification`.

## Run locally

Requires Node 18+.

```bash
git clone https://github.com/Rakesh4440/confetti-portfolio.git
cd confetti-portfolio
cd server && npm install && cp .env.example .env   # fill in MONGODB_URL, JWT_SECRET, Cloudinary keys
cd ../client && npm install && cp .env.example .env.local   # fill in Firebase web config
npm run dev   # starts the client (localhost:3000) and the server (localhost:4000) together
```

For the client's `.env.local`, set `REACT_APP_BACKEND_BASE_URL=http://localhost:4000/api/v1`.

Redis, the Firebase service account and email are optional locally. Without them the server uses an in-memory cache, turns off push notifications, and prints OTP emails to the console.

## Deployment

**Backend on Render:** New → Blueprint → select this repo. [`render.yaml`](render.yaml) sets up the service from `server/`. Fill in the variables listed in [`server/.env.example`](server/.env.example). Set `CLIENT_URL` to the Vercel URL once you have it.

**Frontend on Vercel:** import the repo with Root Directory set to `client`, and add the variables from [`client/.env.example`](client/.env.example). `REACT_APP_BACKEND_BASE_URL` is the Render URL plus `/api/v1`.

**Afterwards:** add the Vercel domain to Firebase → Authentication → Authorized domains. Also allow `0.0.0.0/0` in MongoDB Atlas Network Access, because Render's free plan has no fixed IP address.

## Folder structure

```
server/   Express API: routes/, controllers/, models/, middlewares/, configs/, mail/, utils/
client/   React app: src/components, src/pages, src/services (API calls), src/slices (Redux)
```

## Credits

Confetti was originally built by [Ashutosh Kumar](https://github.com/ash956901) and [Sanchit Vijay](https://github.com/sanchiitvijay). This fork adapts it for free-tier hosting with a Render blueprint, Vercel configuration, Brevo SMTP email, environment-based CORS, and optional Redis/Firebase/email so it runs with minimal setup.

## License

MIT. See [LICENSE](LICENSE).
