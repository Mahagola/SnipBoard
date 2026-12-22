# SnipBoard

SnipBoard is a small web app for sharing code. Paste a snippet, pick its language,
and get a short link that shows it with syntax highlighting. Logged-in users can
also upload files and share them by link.

Live site: https://suryansh778.pythonanywhere.com

## Features

- Create snippets with or without an account
- Syntax highlighting for 70+ languages, with line numbers
- Short links like `/p/abc123`, either chosen by you or generated
- Copy code and copy link buttons
- Search snippets by title or code
- Accounts: sign up, log in, log out
- Only the author can delete a snippet
- File uploads for logged-in users (up to 5 MB)
- Django admin for managing everything

## Tech stack

| Part | Built with |
|---|---|
| Frontend | React 19, React Router, Vite, Tailwind CSS |
| Backend | Python, Django 5.2, Django REST Framework |
| Database | SQLite |

## Project structure

```
backend/                Django project (JSON API + admin)
  snippet_share/        settings and URL configuration
  snip_app/             snippets: model, API, tests
  accounts/             sign up / log in / log out
  fileupload/           file uploads
  requirements.txt
frontend/               React app
  src/pages/            one file per page
  src/components/       shared UI pieces
  src/api.js            all calls to the backend
  dist/                 built site, served by Django in production
DEPLOY.md               how to put the site online
```

## Running locally

Requirements: Python 3.10 or newer, and Node.js 20.19+ or 22.12+.

The app runs as two servers while developing: Django on port 8000 and the
React dev server on port 5173.

**1. Backend**

```
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1          # Windows PowerShell
# source .venv/bin/activate         # macOS / Linux
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser    # optional, for the admin site
python manage.py runserver
```

**2. Frontend** (in a second terminal)

```
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The React dev server forwards `/api`, `/media` and
`/admin` requests to Django, so the admin site is at http://localhost:5173/admin/.

## Tests

```
cd backend
python manage.py test
```

## API

| Method | URL | Description |
|---|---|---|
| GET | `/api/snips/?search=&limit=` | List snippets, newest first |
| POST | `/api/snips/` | Create a snippet |
| GET | `/api/snips/<code>/` | Get one snippet |
| DELETE | `/api/snips/<code>/` | Delete a snippet (author only) |
| GET | `/api/languages/` | Languages for the dropdown |
| GET | `/api/auth/me/` | Current user |
| POST | `/api/auth/signup/` `/login/` `/logout/` | Accounts |
| GET, POST | `/api/uploads/` | Your uploads / upload a file |

## Deployment

See [DEPLOY.md](DEPLOY.md) for step-by-step instructions for PythonAnywhere.
After changing React code, run `npm run build` in `frontend/` and commit
`frontend/dist`, because the server uses that built copy.

## Credits

Started from [Snippet-Share](https://github.com/PragatiVerma18/Snippet-Share)
by Pragati Verma and contributors. This version has a rewritten React frontend
and an upgraded Django backend.
