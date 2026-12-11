Final project checkpoint: Show Watchlist
Tristan Skeritt
GitHub: https://github.com/TDS121/Show-Watchlist

What I have right now
- An Express + MongoDB back end and a React + Vite front end (in the class folder).
- A login page built from Lab 9 and connected to MongoDB. You can create an account,
  log in, stay logged in after a reload, and log out.
- Passwords are saved as bcrypt hashes, not plain text, and logins use a session cookie.
- Error handling: the server sends clear messages for a bad username, a short password,
  a username that's taken, a wrong password, and too many wrong tries (wait 15 minutes).
  The login form shows those messages, and if the server can't be reached the page says
  so instead of breaking.
- It runs on my laptop. The steps to run it are at the bottom of FinREADME.md.

What I'm working on now
Getting it running on my VM. The page will go at /watchlist/, but /api/ already goes to my
Lab 6 jokes API, so I'm working out how the Watchlist's API will run next to it (probably
its own path, /watchlist/api/, on a different port).