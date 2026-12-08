// New (no lab covers it), built from lab 3's fetch and lab 8's map and filter.
// The episode list inside the details box, with a checkbox on every episode.
import { useEffect, useState } from "react";

// props.item is the saved show. Its watched_episodes is the list of episode
// ids that are ticked. props.onUpdate saves a new list to the back end.
function Episodes(props) {
  // every episode of the show, from TVMaze
  const [episodes, setEpisodes] = useState([]);
  const [status, setStatus] = useState("Loading episodes...");

  const tvmazeId = props.item.tvmaze_id;
  const watchedIds = props.item.watched_episodes;

  // Ask TVMaze for the episodes when the box opens
  useEffect(
    function () {
      async function loadEpisodes() {
        try {
          const response = await fetch("https://api.tvmaze.com/shows/" + tvmazeId + "/episodes");
          if (!response.ok) {
            throw new Error("TVMaze answered " + response.status);
          }
          const data = await response.json();
          // Keep only the parts the page uses
          setEpisodes(
            data.map(function (episode) {
              return { id: episode.id, season: episode.season, number: episode.number, name: episode.name };
            })
          );
          setStatus(data.length === 0 ? "TVMaze has no episodes for this show." : "");
        } catch (err) {
          console.log("couldn't load the episodes:", err);
          setStatus("Couldn't load the episodes.");
        }
      }
      loadEpisodes();
    },
    [tvmazeId]
  );

  // Ticks or unticks one episode, then saves the whole list
  function handleTick(episodeId) {
    let newIds;
    if (watchedIds.includes(episodeId)) {
      // it was ticked: keep every id except this one
      newIds = watchedIds.filter(function (id) {
        return id !== episodeId;
      });
    } else {
      newIds = [...watchedIds, episodeId];
    }
    props.onUpdate(props.item._id, { watched_episodes: newIds });
  }

  // The season numbers, each one once: [1, 2, 3, ...]
  const seasons = [];
  episodes.forEach(function (episode) {
    if (!seasons.includes(episode.season)) {
      seasons.push(episode.season);
    }
  });

  // The episodes that are ticked, and the first one that isn't
  const watched = episodes.filter(function (episode) {
    return watchedIds.includes(episode.id);
  });
  const nextUp = episodes.find(function (episode) {
    return !watchedIds.includes(episode.id);
  });

  // One line in the list: a checkbox and the episode's name
  function createEpisode(episode) {
    return (
      <li key={episode.id}>
        <label>
          <input
            type="checkbox"
            checked={watchedIds.includes(episode.id)}
            onChange={function () {
              handleTick(episode.id);
            }}
          />{" "}
          {episode.number}. {episode.name}
        </label>
      </li>
    );
  }

  // One season: a line you can click open, with its episodes inside.
  // <details> and <summary> are plain HTML that opens and closes by itself.
  function createSeason(season) {
    const inSeason = episodes.filter(function (episode) {
      return episode.season === season;
    });
    const doneInSeason = inSeason.filter(function (episode) {
      return watchedIds.includes(episode.id);
    });
    return (
      <details key={season} className="season">
        <summary>
          Season {season} ({doneInSeason.length} of {inSeason.length})
        </summary>
        <ul>{inSeason.map(createEpisode)}</ul>
      </details>
    );
  }

  return (
    <div className="episodes">
      <h3>Episodes</h3>
      {status && <p className="status">{status}</p>}
      {episodes.length > 0 && (
        <p>
          <strong>
            {watched.length} of {episodes.length} watched.
          </strong>{" "}
          {nextUp
            ? "Next up: season " + nextUp.season + ", episode " + nextUp.number + " (" + nextUp.name + ")"
            : "You've seen them all!"}
        </p>
      )}
      {seasons.map(createSeason)}
    </div>
  );
}

export default Episodes;
