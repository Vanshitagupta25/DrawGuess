# DrawGuess 🎨

A real-time multiplayer drawing and guessing game inspired by skribbl.io. One player draws, everyone else guesses — earn points for speed, become the champion.

🔗 **Live Demo:** [https://drawguess-zeta.vercel.app](https://drawguess-zeta.vercel.app)

---

## Screenshots

### Home Page
![DrawGuess Home Page](docs/screenshots/home.png)

---

## Features

- **Real-time drawing sync** — strokes appear instantly for all players via Socket.io
- **Turn-based rounds** — each player takes a turn as the drawer
- **Word selection** — the drawer picks from 1–5 word choices per turn
- **Scoring** — faster correct guesses earn more points; drawer earns a share of each guesser's score
- **Hints** — letters are revealed progressively during a turn
- **Winner podium** — 1st, 2nd and 3rd place displayed with avatars after the game
- **Reconnect support** — refreshing or closing a tab holds your seat for 15 seconds
- **Configurable rooms** — host sets players (2–20), rounds (2–10), draw time (15–240 s), word choices (1–5), hints (0–5)
- **Drawing tools** — brush size, colours, flood fill, undo, clear
- **Expressive avatars** — 12 unique characters to choose from

---

## Tech Stack

**Frontend**
- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- Socket.io-client
- React Router DOM
- Axios
- Lucide React
- React Hot Toast

**Backend**
- Node.js + Express
- Socket.io
- MongoDB + Mongoose
- dotenv
- cors

**Drawing**
- HTML5 Canvas API
- Native pointer events
- Custom scanline flood fill

---

## Project Structure

```
DrawGuess/
├── frontend/          # React + Vite app
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── pages/
│   │   └── types.ts
│   ├── public/
│   └── vite.config.ts
│
└── backend/           # Node + Express API
    ├── config/
    ├── game/          # Room engine, constants, RoomManager
    ├── middleware/
    ├── models/        # Mongoose models (Word, GameResult)
    ├── routes/
    ├── services/
    ├── socket/
    └── app.js
```

---

## Local Development

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

### Backend

```bash
cd backend
npm install
```

Create a `.env` file in `backend/`:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://localhost:27017/drawguess

# Game timing (seconds)
CHOOSE_SECONDS=15
TURN_END_SECONDS=6
DISCONNECT_GRACE_SECONDS=15
```

Start the server:

```bash
npm run dev      # development (nodemon)
npm start        # production
```

### Frontend

```bash
cd frontend
npm install
```

Create a `.env` file in `frontend/`:

```env
VITE_SERVER_URL=http://localhost:5000
```

Start the dev server:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

---

## Deployment

### Backend → Render

1. Push your code to GitHub.

2. Go to [render.com](https://render.com) → **New → Web Service** → connect your repo.

3. Configure the service:

   | Field | Value |
   |---|---|
   | **Root Directory** | `backend` |
   | **Build Command** | `npm install` |
   | **Start Command** | `node app.js` |

4. Add **Environment Variables** in the Render dashboard:

   | Key | Value |
   |---|---|
   | `CLIENT_URL` | Your Vercel frontend URL (e.g. `https://drawguess-zeta.vercel.app`) |
   | `MONGO_URI` | Your MongoDB Atlas connection string |
   | `CHOOSE_SECONDS` | `15` |
   | `TURN_END_SECONDS` | `6` |
   | `DISCONNECT_GRACE_SECONDS` | `15` |

   > **Note:** `PORT` is set automatically by Render — do not override it.

5. Deploy. Once live, test it by visiting `https://your-render-app.onrender.com/` — it should return `{"name":"DrawGuess API","status":"running"}`.

6. In MongoDB Atlas → **Network Access**, add `0.0.0.0/0` to allow connections from Render's dynamic IPs.

---

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project** → import your repo.

2. Configure the project:

   | Field | Value |
   |---|---|
   | **Root Directory** | `frontend` |
   | **Framework Preset** | Vite |
   | **Build Command** | `npm run build` |
   | **Output Directory** | `dist` |

3. Add **Environment Variables**:

   | Key | Value |
   |---|---|
   | `VITE_SERVER_URL` | Your Render backend URL (e.g. `https://your-render-app.onrender.com`) |

4. Deploy.

> **Important:** `VITE_SERVER_URL` must be set **before** the build runs. If you add or change it after deploying, trigger a redeploy from the Vercel dashboard for the change to take effect.

---

## Environment Variables Reference

### Backend (`.env`)

| Variable | Default | Description |
|---|---|---|
| `PORT` | `5000` | Server port (set automatically on Render) |
| `CLIENT_URL` | `http://localhost:5173` | Frontend origin for CORS. Multiple origins: comma-separated |
| `MONGO_URI` | — | MongoDB connection string |
| `CHOOSE_SECONDS` | `15` | Seconds the drawer has to pick a word |
| `TURN_END_SECONDS` | `6` | Seconds shown on the turn summary screen |
| `DISCONNECT_GRACE_SECONDS` | `15` | Seconds a seat is held after a player disconnects |

### Frontend (`.env`)

| Variable | Default | Description |
|---|---|---|
| `VITE_SERVER_URL` | `http://localhost:5000` | Backend server URL |

---

## Game Rules

1. The host creates a room and shares the link or room code.
2. Players join and pick an avatar and name.
3. The host starts the game.
4. Each round, every player takes a turn as the drawer.
5. The drawer picks a word and draws it on the canvas.
6. Guessers type their answers in the chat — correct guesses earn points based on speed.
7. After all rounds, the podium shows the top 3 players.

---

## Scripts (Backend)

```bash
npm run simulate          # Run a full 3-bot game simulation
npm run simulate:refresh  # Test the disconnect/reconnect grace period
npm run simulate:timer    # Test the server-authoritative countdown timer
```

---

## License

MIT
