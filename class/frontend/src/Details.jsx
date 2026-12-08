// From lab 3 - fetch with await and try/catch, inside a useEffect like the todo app.
// The details box that opens when you click a poster: genres, network,
// what the show is about, and the episodes if the show is on your list.
import { useEffect, useState } from "react";
import Episodes from "./Episodes.jsx";

// props.show is the show that was clicked ({ tvmaze_id, title, year, image }).
// props.saved is the same show from the watchlist, if it's on there.
// props.onUpdate changes a saved show, props.onClose closes the box.
function Details(props) {
  // what TVMaze says about the show, or null while it's loading
  const [info, setInfo] = useState(null);
  const [status, setStatus] = useState("Loading...");

  // Ask TVMaze about this one show when the box opens
  useEffect(
    function () {
      async function loadDetails() {
        try {
          const response = await fetch("https://api.tvmaze.com/shows/" + props.show.tvmaze_id);
          if (!response.ok) {
            throw new Error("TVMaze answered " + response.status);
          }
          const data = await response.json();

          // Shows on TV have a network, streaming shows have a webChannel instead
          let network = "Not listed";
          if (data.network) {
            network = data.network.name;
          } else if (data.webChannel) {
            network = data.webChannel.name;
          }

          setInfo({
            genres: data.genres.length > 0 ? data.genres.join(", ") : "Not listed",
            network: network,
            status: data.status,
            // The summary comes as HTML like <p>...</p>. Take the tags out and
            // show it as plain text, so nothing in it can run as code.
            summary: data.summary ? data.summary.replace(/<[^>]+>/g, "") : "",
          });
          setStatus("");
        } catch (err) {
          console.log("couldn't load the details:", err);
          setStatus("Couldn't reach TVMaze. Check your connection and try again.");
        }
      }
      loadDetails();
    },
    [props.show.tvmaze_id]
  );

  // Clicking the dark area around the box closes it (but not clicks inside the box)
  function handleOverlayClick(event) {
    if (event.target === event.currentTarget) {
      props.onClose();
    }
  }

  return (
    <div className="overlay" onClick={handleOverlayClick}>
      <div className="details">
        <div className="details-top">
          {props.show.image && <img className="details-poster" src={props.show.image} alt={props.show.title} />}
          <div>
            <h2>{props.show.title}</h2>
            {status && <p className="status">{status}</p>}
            {info && (
              <div>
                <p>
                  <strong>Genres:</strong> {info.genres}
                </p>
                <p>
                  <strong>Network:</strong> {info.network}
                </p>
                <p>
                  <strong>Status:</strong> {info.status}
                </p>
                <p>{info.summary}</p>
              </div>
            )}
          </div>
        </div>

        {props.saved ? (
          <Episodes item={props.saved} onUpdate={props.onUpdate} />
        ) : (
          <p className="status">Add this show to your watchlist to tick off its episodes.</p>
        )}

        <button onClick={props.onClose}>Close</button>
      </div>
    </div>
  );
}

export default Details;
