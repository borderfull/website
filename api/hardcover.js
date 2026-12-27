// /api/hardcover — Vercel function. Needs the HARDCOVER_TOKEN environment variable.

const QUERY = `{
  me {
    user_books(where: { status_id: { _eq: 2 } }, order_by: { date_added: desc }, limit: 10) {
      book { title slug release_year cached_contributors }
    }
  }
}`;

async function currentlyReading() {
  const token = (process.env.HARDCOVER_TOKEN || '').replace(/^Bearer\s+/i, '').trim();
  if (!token) throw new Error('HARDCOVER_TOKEN is not set');
  const r = await fetch('https://api.hardcover.app/v1/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      authorization: `Bearer ${token}`,
      'user-agent': 'princetomar.com currently-reading shelf',
    },
    body: JSON.stringify({ query: QUERY }),
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw new Error(`Hardcover returned ${r.status}`);
  const json = await r.json();
  if (json.errors) throw new Error(json.errors[0].message);
  const me = [].concat(json.data.me)[0];
  return me.user_books.map(({ book }) => ({
    title: book.title,
    author: (book.cached_contributors || [])
      .filter((c) => !c.contribution || c.contribution === 'Author')
      .map((c) => c.author && c.author.name)
      .filter(Boolean)
      .join(', '),
    year: book.release_year ? String(book.release_year) : '',
    link: `https://hardcover.app/books/${book.slug}`,
  }));
}

export default async function handler(req, res) {
  try {
    const books = await currentlyReading();
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
    res.status(200).json({ source: 'hardcover', books });
  } catch (e) {
    console.error(e);
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ source: 'hardcover', books: [] });
  }
}
