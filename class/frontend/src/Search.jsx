// From lab 3 - Book Finder (searchBooks, the submit listener, renderResults),
// rewritten as a React component. Open Library became TVMaze.
import { useEffect, useState } from "react";
import Input from "./Input.jsx";
import Show from "./Show.jsx";

// TVMaze sends a lot about each show. Keep only the parts the page uses.
// Some shows have no picture or no date, so check before using them (lab 3, step 10).
function toShow(show) {
  return {
    tvmaze_id: show.id,
    title: show.name,
    year: show.premiered ? Number(show.premiered.slice(0, 4)) : null,
    image: show.image ? show.image.medium : "",
  };
}

// From lab 3 - searchBooks: asks TVMaze and gives back the list of shows.
// TVMaze needs no API key, so the browser can ask it directly.
async function searchShows(query) {
  const url = "https://api.tvmaze.com/search/shows?q=" + encodeURIComponent(query);
  console.log("fetching", url);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("TVMaze answered " + response.status);
  }
  const data = await response.json();

  // TVMaze sends [{ score, show: {...} }, ...]
  return data.map(function (result) {
    return toShow(result.show);
  });
}

// Asks TVMaze for its first page of shows and keeps the 12 most popular.
// TVMaze gives every show a "weight" from 0 to 100 for how popular it is.
async function popularShows() {
  const response = await fetch("https://api.tvmaze.com/shows?page=0");
  if (!response.ok) {
    throw new Error("TVMaze answered " + response.status);
  }
  const data = await response.json();

  // Biggest weight first. When two shows tie, the better rated one goes first.
  data.sort(function (a, b) {
    return b.weight - a.weight || b.rating.average - a.rating.average;
  });
  return data.slice(0, 12).map(toShow);
}

// The search box and the list of results.
// props.watchlist is the list of shows already saved, props.onAdd saves one
// more and props.onOpen opens the details box (all from Watchlist.jsx).
function Search(props) {
  // what's typed in the box
  const [query, setQuery] = useState("");
  // the shows TVMaze sent back
  const [shows, setShows] = useState([]);
  // a message under the box: "Searching...", "No shows found", or "" for nothing
  const [status, setStatus] = useState("");
  // the popular shows, shown until there are search results
  const [popular, setPopular] = useState([]);

  // Load the popular shows once, when the search first shows.
  // From 333FullToDo Todos.jsx - fetch once in useEffect
  useEffect(function () {
    async function loadPopular() {
      try {
        setPopular(await popularShows());
      } catch (err) {
        // Not a big problem: the page just has no popular shows on it
        console.log("couldn't load the popular shows:", err);
      }
    }
    loadPopular();
  }, []);

  function handleChange(event) {
    setQuery(event.target.value);
  }

  // Runs when the form is submitted (Enter or the Search button)
  async function handleSubmit(event) {
    event.preventDefault(); // stop the page reloading (lab 3)
    if (query.trim() === "") {
      setStatus("Type a show name first.");
      return;
    }

    setStatus("Searching...");
    // try runs the search; if it fails (like no internet) it jumps to catch (lab 3, step 11)
    try {
      const found = await searchShows(query);
      console.log("got", found);
      setShows(found);
      setStatus(found.length === 0 ? "No shows found" : "");
    } catch (err) {
      console.log("something went wrong:", err);
      setStatus("Couldn't reach TVMaze. Check your connection and try again.");
    }
  }

  // From lab 8 - createContact: takes one show and returns one Show card.
  // If the show is already on the watchlist, the button says so and can't be clicked.
  function createShow(show) {
    const isSaved = props.watchlist.some(function (item) {
      return item.tvmaze_id === show.tvmaze_id;
    });
    return (
      <Show
        key={show.tvmaze_id}
        title={show.title}
        year={show.year}
        image={show.image}
        onOpen={function () {
          props.onOpen(show);
        }}
        buttonText={isSaved ? "On your list" : "Add to watchlist"}
        buttonDisabled={isSaved}
        onButtonClick={function () {
          props.onAdd(show);
        }}
      />
    );
  }

  return (
    <div>
      <form className="search-form" onSubmit={handleSubmit}>
        <Input
          type="text"
          placeholder="Search for a show"
          value={query}
          onChange={handleChange}
        />
        <button type="submit">Search</button>
      </form>
      {status && <p className="status">{status}</p>}
      <ul className="shows">{shows.map(createShow)}</ul>

      {/* Until a search finds something, show the popular shows instead */}
      {shows.length === 0 && popular.length > 0 && (
        <div>
          <h2>Popular shows</h2>
          <ul className="shows">{popular.map(createShow)}</ul>
        </div>
      )}
    </div>
  );
}

export default Search;
