// From 333FullToDo Todos.jsx - fetch the list when the page loads,
// then POST to add a show and DELETE to remove one
import { useEffect, useState } from "react";
import Search from "./Search.jsx";
import Show from "./Show.jsx";

// Everything a logged-in person sees: their watchlist, then the search
function Watchlist() {
  // the shows saved in the database for this person
  const [items, setItems] = useState([]);
  // an error message, or "" when there's no error
  const [message, setMessage] = useState("");

  // When this part of the page first shows, ask the back end for this
  // person's watchlist. From 333FullToDo Todos.jsx - fetch once in useEffect
  useEffect(function () {
    async function loadWatchlist() {
      try {
        const response = await fetch("/api/watchlist");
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
      const response = await fetch("/api/watchlist", {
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
      const response = await fetch("/api/watchlist/" + id, { method: "DELETE" });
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

  // From lab 8 - createContact: takes one saved show and returns one Show card
  function createItem(item) {
    return (
      <Show
        key={item._id}
        title={item.title}
        year={item.year}
        image={item.image}
        buttonText="Remove"
        onButtonClick={function () {
          removeShow(item._id);
        }}
      />
    );
  }

  return (
    <div>
      <h2>My watchlist</h2>
      {message && <p className="error">{message}</p>}
      {items.length === 0 && <p className="status">Nothing here yet. Search for a show and add it.</p>}
      <ul className="shows">{items.map(createItem)}</ul>

      <h2>Find a show</h2>
      <Search watchlist={items} onAdd={addShow} />
    </div>
  );
}

export default Watchlist;
