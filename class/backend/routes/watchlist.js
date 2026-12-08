// From 333FullToDo routes/routes.js - GET all, POST a new one,
// PUT to change one and DELETE to remove one, both by id
import express from "express";
import mongoose from "mongoose";

import { WatchlistItem } from "../models/watchlistItem.js";

const router = express.Router();

// New (no lab covers it): a login check that runs before every route in this
// file. No session means not logged in, so stop here with 401.
router.use(function (req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Please log in first." });
  }
  next();
});

// GET /watchlist - the logged-in person's shows, newest first.
// user_id comes from the session, never from the browser, so nobody can
// ask for someone else's list.
router.get("/", async function (req, res) {
  const items = await WatchlistItem.find({ user_id: req.session.userId }).sort({ added_at: -1 });
  res.json(items);
});

// POST /watchlist - save one show to the logged-in person's list
router.post("/", async function (req, res) {
  const body = req.body || {};

  // Check what the browser sent before saving it
  if (!Number.isInteger(body.tvmaze_id)) {
    return res.status(400).json({ error: "That show is missing its TVMaze id." });
  }
  if (typeof body.title !== "string" || body.title.trim() === "" || body.title.length > 200) {
    return res.status(400).json({ error: "That show is missing its title." });
  }
  const year = Number.isInteger(body.year) ? body.year : null;
  // Only keep picture links that really point at TVMaze
  const isTvmazeImage = typeof body.image === "string" && body.image.startsWith("https://static.tvmaze.com/");
  const image = isTvmazeImage ? body.image : "";

  const existing = await WatchlistItem.findOne({ user_id: req.session.userId, tvmaze_id: body.tvmaze_id });
  if (existing) {
    return res.status(409).json({ error: "That show is already on your watchlist." });
  }

  const item = await WatchlistItem.create({
    user_id: req.session.userId,
    tvmaze_id: body.tvmaze_id,
    title: body.title.trim(),
    year: year,
    image: image,
  });
  res.status(201).json(item);
});

// PUT /watchlist/:id - change one saved show: mark it watched, give it stars,
// or tick off episodes. The body can have watched (true or false), rating
// (1 to 5, or null for no stars) and watched_episodes (a list of episode ids).
router.put("/:id", async function (req, res) {
  const id = req.params.id;
  const body = req.body || {};

  // Check what the browser sent before saving it
  if (body.watched !== undefined && typeof body.watched !== "boolean") {
    return res.status(400).json({ error: "watched has to be true or false." });
  }
  const ratingOk = body.rating === null || (Number.isInteger(body.rating) && body.rating >= 1 && body.rating <= 5);
  if (body.rating !== undefined && !ratingOk) {
    return res.status(400).json({ error: "A rating is 1 to 5 stars." });
  }
  // A list of whole numbers, and not a silly-long one
  const episodes = body.watched_episodes;
  const episodesOk = Array.isArray(episodes) && episodes.length <= 5000 && episodes.every(Number.isInteger);
  if (episodes !== undefined && !episodesOk) {
    return res.status(400).json({ error: "watched_episodes has to be a list of episode ids." });
  }

  // Searching by _id AND user_id means you can only change your own shows
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ error: "That show isn't on your watchlist." });
  }
  const item = await WatchlistItem.findOne({ _id: id, user_id: req.session.userId });
  if (!item) {
    return res.status(404).json({ error: "That show isn't on your watchlist." });
  }

  // Only these three things can be changed, whatever else the body has in it
  if (body.watched !== undefined) {
    item.watched = body.watched;
  }
  if (body.rating !== undefined) {
    item.rating = body.rating;
  }
  if (episodes !== undefined) {
    item.watched_episodes = episodes;
  }
  await item.save();
  res.json(item);
});

// DELETE /watchlist/:id - take one show off the list.
// Searching by _id AND user_id means you can only delete your own shows.
router.delete("/:id", async function (req, res) {
  const id = req.params.id;
  const notFound = { error: "That show isn't on your watchlist." };

  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json(notFound);
  }
  const deleted = await WatchlistItem.findOneAndDelete({ _id: id, user_id: req.session.userId });
  if (!deleted) {
    return res.status(404).json(notFound);
  }
  res.sendStatus(204);
});

export default router;
