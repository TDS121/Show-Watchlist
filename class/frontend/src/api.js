// Where the back end is, as seen from the page.
// On your laptop the page is at / so this is "/api" (Vite passes it on to port 3000).
// On the school server the page is at /watchlist/ so this is "/watchlist/api"
// (nginx passes it on to the back end). Vite fills in BASE_URL when it builds the page.
export const API = import.meta.env.BASE_URL + "api";
