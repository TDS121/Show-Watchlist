// From 333FullToDo Todos.jsx - fetch the list when the page loads,
// then POST to add a show, PUT to change one and DELETE to remove one
import { useEffect, useState } from "react";
import { API } from "./api.js";
import Details from "./Details.jsx";
import Search from "./Search.jsx";
import Show from "./Show.jsx";

// Everything a logged-in person sees: the page buttons, then one of the
// three pages (Search, My watchlist, Watched).
function Watchlist() {
  // the shows saved in the database for this person
  const [items, setItems] = useState([]);
  // an error message, or "" when there's no error
  const [message, setMessage] = useState("");
  // which page is showing: "search", "watchlist" or "watched"
  const [page, setPage] = useState("search");
  // the show whose details box is open, or null when the box is closed
  const [openShow, setOpenShow] = useState(null);

  // When this part of the page first shows, ask the back end for this
  // person's watchlist. From 333FullToDo Todos.jsx - fetch once in useEffect
  useEffect(function () {
    async function loadWatchlist() {
      try {
        const response = await fetch(API + "/watchlist");
        const data = await response.json();
        if (!response.ok) {
          setMessage(data.error);
          return;
        }
        setItems(data);
      } catch (err) {
        console.log("couldn't load the watchlist:", err);
        setMessage("Couldn't reach the server. Is the back end running?");
      }
    }
    loadWatchlist();
  }, []);

  // Saves one show from the search results (the Add to watchlist button)
  async function addShow(show) {
    try {
      const response = await fetch(API + "/watchlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(show),
      });
      const data = await response.json();
      if (!response.ok) {
        // The back end says what went wrong, like "already on your watchlist"
        setMessage(data.error);
        return;
      }
      setMessage("");
      // The back end sends the saved show back. Put it first in the list.
      // (...items means "all the shows that were already there", like in the todo app)
      setItems([data, ...items]);
    } catch (err) {
      console.log("couldn't add the show:", err);
      setMessage("Couldn't reach the server. Is the back end running?");
    }
  }

  // Takes one show off the list (the Remove button). id is the show's _id in MongoDB.
  async function removeShow(id) {
    try {
      const response = await fetch(API + "/watchlist/" + id, { method: "DELETE" });
      if (!response.ok) {
        const data = await response.json();
        setMessage(data.error);
        return;
      }
      setMessage("");
      // From lab 8 - filter: keep every show except the one that was just removed
      setItems(
        items.filter(function (item) {
          return item._id !== id;
        })
      );
    } catch (err) {
      console.log("couldn't remove the show:", err);
      setMessage("Couldn't reach the server. Is the back end running?");
    }
  }

  // Changes one saved show (the Watched button, the stars and the episode ticks).
  // changes is { watched: true } or { rating: 4 }, for example.
  // From 333FullToDo Todo.jsx - handleUpdate: PUT the change, then update the list
  async function updateShow(id, changes) {
    try {
      const response = await fetch(API + "/watchlist/" + id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error);
        return;
      }
      setMessage("");
      // From lab 8 - map: swap the changed show into the list, keep the others as they are
      setItems(
        items.map(function (item) {
          return item._id === id ? data : item;
        })
      );
    } catch (err) {
      console.log("couldn't change the show:", err);
      setMessage("Couldn't reach the server. Is the back end running?");
    }
  }

  // From lab 8 - filter: split the saved shows between the two pages
  const toWatch = items.filter(function (item) {
    return !item.watched;
  });
  const watched = items.filter(function (item) {
    return item.watched;
  });

  // The details box needs to know if the open show is on the list
  // (only saved shows can have episodes ticked off)
  let openSaved = null;
  if (openShow) {
    openSaved = items.find(function (item) {
      return item.tvmaze_id === openShow.tvmaze_id;
    });
  }

  // One page button. The one for the page you're on gets the "current" look.
  function createTab(name, text) {
    return (
      <button
        className={page === name ? "tab current" : "tab"}
        onClick={function () {
          setPage(name);
        }}
      >
        {text}
      </button>
    );
  }

  // From lab 8 - createContact: one card for the My watchlist page
  function createToWatch(item) {
    return (
      <Show
        key={item._id}
        title={item.title}
        year={item.year}
        image={item.image}
        onOpen={function () {
          setOpenShow(item);
        }}
        buttonText="Watched"
        onButtonClick={function () {
          updateShow(item._id, { watched: true });
        }}
        secondButtonText="Remove"
        onSecondButtonClick={function () {
          removeShow(item._id);
        }}
      />
    );
  }

  // One card for the Watched page: the same card, with stars to rate it
  function createWatched(item) {
    return (
      <Show
        key={item._id}
        title={item.title}
        year={item.year}
        image={item.image}
        onOpen={function () {
          setOpenShow(item);
        }}
        rating={item.rating}
        onRate={function (stars) {
          updateShow(item._id, { rating: stars });
        }}
        secondButtonText="Remove"
        onSecondButtonClick={function () {
          removeShow(item._id);
        }}
      />
    );
  }

  return (
    <div>
      {/* The page buttons, with how many shows are on each list */}
      <nav className="tabs">
        {createTab("search", "Search")}
        {createTab("watchlist", "My watchlist (" + toWatch.length + ")")}
        {createTab("watched", "Watched (" + watched.length + ")")}
      </nav>

      {message && <p className="error">{message}</p>}

      {/* The search stays on the page but hidden, so the results are still
          there when you come back to it from another page */}
      <div hidden={page !== "search"}>
        <Search watchlist={items} onAdd={addShow} onOpen={setOpenShow} />
      </div>

      {page === "watchlist" && (
        <div>
          <h2>My watchlist</h2>
          {toWatch.length === 0 && <p className="status">Nothing here yet. Search for a show and add it.</p>}
          <ul className="shows">{toWatch.map(createToWatch)}</ul>
        </div>
      )}

      {page === "watched" && (
        <div>
          <h2>Watched</h2>
          {watched.length === 0 && (
            <p className="status">Nothing here yet. Click Watched on a show in your watchlist.</p>
          )}
          <ul className="shows">{watched.map(createWatched)}</ul>
        </div>
      )}

      {/* The details box, only while a show is open. key makes React start a
          fresh box for each show, so the last show's details never show by mistake. */}
      {openShow && (
        <Details
          key={openShow.tvmaze_id}
          show={openShow}
          saved={openSaved}
          onUpdate={updateShow}
          onClose={function () {
            setOpenShow(null);
          }}
        />
      )}
    </div>
  );
}

export default Watchlist;
