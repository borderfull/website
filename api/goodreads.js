// /api/goodreads — Vercel serverless function
// Goodreads retired its RSS feeds and serves this server a bot check instead of the profile,
// so the currently-reading list is kept here by hand.
// To update: edit BOOKS (one line per book), then commit and push.

const BOOKS = [
  { title: "Walter Benjamin's Grave", author: 'Michael Taussig', year: '2006' },
];

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.status(200).json({ shelf: 'currently-reading', source: 'manual', error: null, books: BOOKS });
}
