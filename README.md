# Watchlist

CS 333 final project. A small web app where you can log in, search for movies and
TV shows, and keep a personal watchlist.

The app is in `class/` and is built from the class labs. It runs on the school server.

## Stack

It uses the same tools as the class labs:

| Part | What | Where it's from |
| --- | --- | --- |
| Back end | Node + Express 5 | Labs 4 and 5, `333FullToDo` |
| Database | MongoDB + Mongoose | Labs 5 and 6, `333FullToDo` |
| Front end | React + Vite | Labs 7, 8 and 9, `333FullToDo` |
| Passwords | bcryptjs (saves a hash, never the password) | new, no lab covers it |
| Staying logged in | express-session (an httpOnly cookie) | new, no lab covers it |

## Architecture

The dashed part is coming next.

```mermaid
flowchart LR
  B["Browser<br/>React app"] -- "/api/..." --> P{{"Vite proxy (laptop)<br/>nginx (server)"}}
  P -- "takes /api off" --> E["Express API<br/>port 3000"]
  E -- Mongoose --> M[("MongoDB<br/>users")]
  E -. "search (coming next)" .-> T["TMDB API"]
```

The browser only ever talks to `/api/...` on its own site, so the login cookie
just works and secrets in `backend/.env` never reach the browser.

## Setup (class version)

You need **Node 22.12 or newer** (`node -v`) and **MongoDB running on port 27017**
(Lab 5 Part 3: `brew services start mongodb-community` on a Mac).

### 1. Back end

```shell
cd class/backend
npm install
cp .env.example .env
```

Open `class/backend/.env` and set `SESSION_SECRET` to a long random string. You can make one with:

```shell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Then start it:

```shell
npm run dev
```

It should print `MongoDB connected` and `Listening on http://localhost:3000 (development)`.

### 2. Front end

In a second terminal:

```shell
cd class/frontend
npm install
npm run dev
```

Open http://localhost:5173.

### 3. Try it

1. Type a username and password, then click **Create account**. You see "Hello, yourname!".
2. Reload the page. You're still logged in.
3. Click **Log out**, then log back in with the same password.
4. Try a wrong password 5 times. The 6th try says to wait 15 minutes.

To see what got saved, run `mongosh watchlist` and then `db.users.find()`. There's
a `password_hash` (it starts with `$2b$12$`), never the password itself.

## Routes

The browser calls these as `/api/auth/...`. Vite (laptop) or nginx (server) takes the `/api` off.

| Method | Path | What it does |
| --- | --- | --- |
| POST | `/auth/register` | Make an account from `{ "username", "password" }` and log in |
| POST | `/auth/login` | Check the password and log in (5 wrong tries, then a 15 minute wait) |
| GET | `/auth/me` | Who is logged in on this browser, or 401 |
| POST | `/auth/logout` | Log out |

## Where things are (class version)

| File | What it is |
| --- | --- |
| `class/backend/index.js` | Settings from `.env`, middleware, login sessions, MongoDB, routes |
| `class/backend/models/user.js` | `users`: username and password hash |
| `class/backend/routes/auth.js` | Register, login, me, logout, and the login rate limit |
| `class/frontend/src/App.jsx` | The page: the login form, or Hello and Log out |
| `class/frontend/src/Login.jsx` | The form, and the calls to `/api/auth/login` and `/register` |
| `class/frontend/src/Input.jsx` | One text box |
| `class/frontend/vite.config.js` | Sends `/api/...` to the back end on port 3000 |

## Progress

- [x] Login page connected to the database
- [ ] Search (TMDB)
- [ ] Watchlist
- [ ] Tests
