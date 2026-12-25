const fs = require('fs');
const path = require('path');
const { setTimeout } = require('timers/promises');

const API_URL = 'https://api.pdga.com/services/json';
const PDGA_NUMBER = '311383';
const FIRST_SEASON = 2025;
const OUTPUT_PATH = path.join(__dirname, '../src/content/discgolf/stats.json');

const PAGE_SIZE = 200;
// Keeps paged requests under the API limit of 70 every 10 seconds
const REQUEST_INTERVAL_MS = 200;
const RATING_BIN_SIZE = 25;

const STATUS_OK = 0;
const STATUS_NO_MATCH = 1;

const toNumber = (value) => (value === null || value === undefined || value === '' ? null : Number(value));

async function login(username, password) {
  const response = await fetch(`${API_URL}/user/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!response.ok) throw new Error(`PDGA login failed with HTTP ${response.status}`);

  const { session_name, sessid, token } = await response.json();
  if (!session_name || !sessid) throw new Error('PDGA login returned no session');
  return { cookie: `${session_name}=${sessid}`, token };
}

async function logout({ cookie, token }) {
  await fetch(`${API_URL}/user/logout`, {
    method: 'POST',
    headers: { Cookie: cookie, 'X-CSRF-Token': token },
  });
}

async function getPlayers(service, params, { cookie }) {
  const response = await fetch(`${API_URL}/${service}?${new URLSearchParams(params)}`, {
    headers: { Cookie: cookie },
  });
  const body = await response.json().catch(() => ({}));
  if (body.status === STATUS_NO_MATCH) return [];
  if (!response.ok || body.status !== STATUS_OK) {
    throw new Error(`PDGA ${service} failed with HTTP ${response.status}: ${body.errmsg ?? 'no message'}`);
  }
  return body.players;
}

async function fetchFieldRatings(season, session) {
  const ratings = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const page = await getPlayers('player-statistics', {
      year: season.year,
      division_code: season.divisionCode,
      country: 'US',
      limit: PAGE_SIZE,
      offset,
    }, session);
    ratings.push(...page.map((entry) => toNumber(entry.rating)).filter(Boolean));
    if (page.length < PAGE_SIZE) return ratings;
    await setTimeout(REQUEST_INTERVAL_MS);
  }
}

function summarizeField(season, ratings) {
  const counts = new Map();
  for (const rating of ratings) {
    const min = Math.floor(rating / RATING_BIN_SIZE) * RATING_BIN_SIZE;
    counts.set(min, (counts.get(min) ?? 0) + 1);
  }

  const mins = [...counts.keys()];
  const bins = [];
  for (let min = Math.min(...mins); min <= Math.max(...mins); min += RATING_BIN_SIZE) {
    bins.push({ min, count: counts.get(min) ?? 0 });
  }

  return {
    year: season.year,
    division: season.division,
    players: ratings.length,
    lowerRated: ratings.filter((rating) => rating < season.rating).length,
    rating: season.rating,
    binSize: RATING_BIN_SIZE,
    bins,
  };
}

async function fetchField(seasons, session) {
  const [latest] = seasons
    .filter((season) => season.rating)
    .sort((a, b) => b.year - a.year || b.events - a.events);
  if (!latest) return null;

  const ratings = await fetchFieldRatings(latest, session);
  return ratings.length ? summarizeField(latest, ratings) : null;
}

async function fetchStats(session) {
  const [player] = await getPlayers('players', { pdga_number: PDGA_NUMBER }, session);
  if (!player) throw new Error(`No PDGA player found for #${PDGA_NUMBER}`);

  const entries = [];
  for (let year = new Date().getFullYear(); year >= FIRST_SEASON; year--) {
    entries.push(...await getPlayers('player-statistics', { pdga_number: PDGA_NUMBER, year }, session));
  }

  const seasons = entries.map((season) => ({
    year: Number(season.year),
    division: season.division_name,
    divisionCode: season.division_code,
    events: toNumber(season.tournaments),
    ratedRounds: toNumber(season.rating_rounds_used),
    points: toNumber(season.points),
    rating: toNumber(season.rating),
  }));

  return {
    player: {
      name: `${player.first_name} ${player.last_name}`,
      pdgaNumber: player.pdga_number,
      classification: player.classification,
      rating: toNumber(player.rating),
      ratingDate: player.rating_effective_date || null,
    },
    seasons,
    field: await fetchField(seasons, session),
  };
}

// PDGA asked for this endpoint to stay private and this repo's logs are public, so errors must never include the URL
async function fetchRatingHistory(url) {
  try {
    const response = await fetch(url);
    const history = (await response.json()).map(({ effectiveDate, rating, roundsUsed }) => ({
      date: effectiveDate.slice(0, 10),
      rating,
      rounds: roundsUsed,
    }));
    const isValid = history.every(({ date, rating, rounds }) =>
      /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isInteger(rating) && Number.isInteger(rounds));
    if (response.ok && history.length && isValid) return history.sort((a, b) => b.date.localeCompare(a.date));
  } catch {
    // Handled by the warning below
  }
  console.warn('PDGA rating history is unavailable, keeping the saved history');
  return null;
}

function mergeRatingHistory(history, { rating, ratingDate }, rounds) {
  if (rating === null || !ratingDate) return history;
  return [{ date: ratingDate, rating, rounds }, ...history.filter((entry) => entry.date !== ratingDate)]
    .sort((a, b) => b.date.localeCompare(a.date));
}

async function main() {
  const { PDGA_USERNAME, PDGA_PASSWORD, PDGA_RATING_HISTORY_URL } = process.env;
  if (!PDGA_USERNAME || !PDGA_PASSWORD) throw new Error('Set PDGA_USERNAME and PDGA_PASSWORD');

  const session = await login(PDGA_USERNAME, PDGA_PASSWORD);
  let stats;
  try {
    stats = await fetchStats(session);
  } finally {
    await logout(session).catch(() => console.warn('PDGA logout failed'));
  }

  const fetchedHistory = await fetchRatingHistory(PDGA_RATING_HISTORY_URL);
  const isCurrent = fetchedHistory?.some((entry) => entry.date === stats.player.ratingDate);
  const savedHistory = JSON.parse(fs.readFileSync(OUTPUT_PATH, 'utf8')).ratingHistory;
  const ratingHistory = isCurrent
    ? fetchedHistory
    : mergeRatingHistory(fetchedHistory ?? savedHistory, stats.player, stats.seasons[0]?.ratedRounds ?? null);
  const output = { ...stats, ratingHistory };
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(output, null, 2)}\n`);
  console.log(`Saved stats for ${stats.player.name} #${stats.player.pdgaNumber}: ${stats.seasons.length} season row(s)`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
