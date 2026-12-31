# Coffee Rating

A full-stack coffee voting app built with Flask, SQLite, and vanilla JavaScript. Every click sends a vote to the backend, atomically increments the count in SQLite, persists votes across server restarts, sorts the list by votes, and highlights the leader.

![Coffee Rating app showing Filter Kaapi leading with 4 votes](screenshots/coffee-rating.png)

## Built with
Python, Flask, SQLite, HTML, CSS, JavaScript (`fetch`)

## Run it on your computer
Requirements: Python 3.10 or newer.

Windows (PowerShell):
```powershell
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python app.py
```

macOS / Linux:
```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python app.py
```

Open http://127.0.0.1:5000 (or set `PORT=5001` if port 5000 is already in use, then open http://127.0.0.1:5001).

## API
| Method | Path | What it does |
|---|---|---|
| GET | `/` | Serves the Coffee Rating page |
| GET | `/items` | Lists all 6 coffees (`id`, `name`, `votes`) sorted highest votes first |
| POST | `/items/<id>/vote` | Atomically adds one vote with `UPDATE items SET votes = votes + 1 WHERE id = ?` and returns the updated item (`404` if the `id` does not exist) |

## How I tested it
1. Started the server and ran `python check_votes.py` (sends 100 simultaneous votes using 16 threads):
```text
PASS  GET /items answers 200 with a list
PASS  there are 4 to 6 items
PASS  every item has id, name and votes
PASS  POST /items/<id>/vote answers 200
PASS  the vote reply holds the saved count
...sending 100 votes at the same moment
PASS  all 100 fast votes were answered with 200
PASS  all 100 fast votes were counted
PASS  voting for an item that does not exist answers 404

7 passed, 0 failed
```

2. Stopped the server, started it again, and ran `python check_votes.py --after-restart`:
```text
PASS  GET /items answers 200 with a list
PASS  the votes are the same after the restart

2 passed, 0 failed
```

## Project structure
```text
app.py              Flask server, SQLite initialization, and API routes
schema.sql          SQLite schema and seed data for 6 coffees
requirements.txt    Python dependencies (Flask)
check_votes.py      Concurrency, 404, and restart persistence checker
screenshots/        App screenshot
static/
  index.html        Main page layout
  app.js            Fetch voting, server-driven counts, sorting, and leader badge
  style.css         Responsive styling and leader highlight
  icons/            Custom SVG icons for each coffee
```

## What I learned
- Read-modify-write (`SELECT` then `UPDATE`) loses votes when requests arrive concurrently; doing a single atomic `UPDATE items SET votes = votes + 1 WHERE id = ?` inside SQLite ensures every vote is counted.
- Checking `cursor.rowcount == 0` reliably identifies missing IDs so the API returns `404` cleanly.
- Updating the UI directly from the server response guarantees the browser always reflects the saved database state, even across restarts.

## Credits
- Starter project, `schema.sql`, coffee descriptions, test script, and SVG coffee icons (`/static/icons/`) provided by VirtualWorks Full Stack Development internship.
