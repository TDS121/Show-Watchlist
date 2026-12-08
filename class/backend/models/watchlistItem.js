// From lab 6 - fruitsProject (a schema, then a model)
// and 333FullToDo models/todos.js (export the model, timestamps)
import mongoose from "mongoose";

// One show on one person's watchlist
const watchlistItemSchema = new mongoose.Schema(
  {
    // Whose list the show is on: the _id of their account in "users"
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    // TVMaze's own number for the show
    tvmaze_id: { type: Number, required: true },
    title: { type: String, required: true },
    year: { type: Number, default: null },
    // Link to the poster picture, or "" when the show has none
    image: { type: String, default: "" },
    // false = still to watch (My watchlist page), true = seen it (Watched page)
    watched: { type: Boolean, default: false },
    // 1 to 5 stars, or null when it hasn't been rated yet
    rating: { type: Number, min: 1, max: 5, default: null },
    // The episodes that have been ticked off: a list of TVMaze's episode numbers (ids)
    watched_episodes: { type: [Number], default: [] },
  },
  {
    // Saves added_at as a date, like createdAt in the todo app
    timestamps: { createdAt: "added_at", updatedAt: false },
  }
);

// MongoDB won't let the same person save the same show twice
watchlistItemSchema.index({ user_id: 1, tvmaze_id: 1 }, { unique: true });

// "watchlist_items" is the collection name
export const WatchlistItem = mongoose.model("WatchlistItem", watchlistItemSchema, "watchlist_items");
