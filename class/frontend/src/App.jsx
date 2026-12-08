// adapted from lab 9 - App.jsx (steps 12 and 15): isLoggedIn and username
// state, and a ternary that shows the pages or the Login form
import { useEffect, useState } from "react";
import "./App.css";
import { API } from "./api.js";
import Login from "./Login.jsx";
import Watchlist from "./Watchlist.jsx";

// The whole page: a header bar on top, then the login form when nobody
// is logged in, or the pages when someone is.
function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  // Dark mode. The browser remembers the choice in localStorage,
  // so it's still dark after a reload.
  const [isDark, setIsDark] = useState(localStorage.getItem("theme") === "dark");

  // When the page loads, ask the back end if this browser is already logged
  // in (the cookie goes along by itself), so a reload doesn't log you out.
  // From 333FullToDo Todos.jsx - fetch once in useEffect
  useEffect(function () {
    async function checkLogin() {
      try {
        const response = await fetch(API + "/auth/me");
        if (response.ok) {
          const data = await response.json();
          setUsername(data.username);
          setIsLoggedIn(true);
        }
      } catch (err) {
        console.log("couldn't check the login:", err);
      }
    }
    checkLogin();
  }, []);

  // Login tells us the name once the back end says the password is right
  function handleLogin(name) {
    setUsername(name);
    setIsLoggedIn(true);
  }

  // Tell the back end to forget this login, then show the form again
  async function handleLogout() {
    try {
      await fetch(API + "/auth/logout", { method: "POST" });
    } catch (err) {
      console.log("couldn't log out:", err);
    }
    setIsLoggedIn(false);
    setUsername("");
  }

  // The Dark mode / Light mode button
  function handleTheme() {
    localStorage.setItem("theme", isDark ? "light" : "dark");
    setIsDark(!isDark);
  }

  return (
    // The "dark" class swaps every color in App.css to the dark set
    <div className={isDark ? "App dark" : "App"}>
      {/* The header bar: title on the left, the person on the right */}
      <header className="header">
        <h1>🎬 Watchlist</h1>
        <div className="user">
          {isLoggedIn && <span>Hello, {username}!</span>}
          <button className="secondary" onClick={handleTheme}>
            {isDark ? "☀️ Light mode" : "🌙 Dark mode"}
          </button>
          {isLoggedIn && <button onClick={handleLogout}>Log out</button>}
        </div>
      </header>

      <main className="main">{isLoggedIn ? <Watchlist /> : <Login onLogin={handleLogin} />}</main>
    </div>
  );
}

export default App;
