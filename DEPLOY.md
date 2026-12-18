# Deploying Snippet-Share to PythonAnywhere

On the live server there is **one** app: Django serves the API, the admin, and the
built React site (from `frontend/dist`). You don't need Node.js on the server,
because the built site is committed to git.

Your site will be at `https://USERNAME.pythonanywhere.com`. In everything below,
replace **USERNAME** with your PythonAnywhere username and **REPO_URL** with your
GitHub repository's URL.

---

## First-time setup

### 1. Create an account
Sign up at https://www.pythonanywhere.com/ (the free "Beginner" plan is enough).

### 2. Get the code onto the server
Open **Consoles → Bash** and run:

```bash
git clone REPO_URL snippet-share
```

If the repository is private, git asks for a username and password. Use your GitHub
username, and for the password a GitHub **personal access token**
(GitHub → Settings → Developer settings → Personal access tokens).

### 3. Create a Python environment and install Django
Still in the Bash console:

```bash
mkvirtualenv --python=python3.12 snipenv
cd ~/snippet-share/snippet_share_project
pip install -r requirements.txt
```

Your prompt now starts with `(snipenv)`. In later consoles, run `workon snipenv` to get it back.

### 4. Set up the database and static files

```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py collectstatic --noinput
```

The server has its own new, empty database: the snippets on your computer are not copied.

### 5. Make a secret key

```bash
python -c "import secrets; print(secrets.token_urlsafe(50))"
```

Copy the line it prints. You'll paste it in step 7. **Never commit it to git.**

### 6. Create the web app
Go to the **Web** tab → **Add a new web app** → **Next** → choose
**Manual configuration** (not the "Django" option) → **Python 3.12** → Next.

On the web app page, fill in:

| Setting | Value |
|---|---|
| Source code | `/home/USERNAME/snippet-share/snippet_share_project` |
| Working directory | `/home/USERNAME/snippet-share/snippet_share_project` |
| Virtualenv | `/home/USERNAME/.virtualenvs/snipenv` |

### 7. Edit the WSGI file
In the **Code** section, click the link to the **WSGI configuration file**, delete
everything in it, and paste this (with your username and the secret key from step 5):

```python
import os
import sys

path = '/home/USERNAME/snippet-share/snippet_share_project'
if path not in sys.path:
    sys.path.insert(0, path)

os.environ['DJANGO_SETTINGS_MODULE'] = 'snippet_share.settings'
os.environ['DJANGO_DEBUG'] = '0'
os.environ['DJANGO_SECRET_KEY'] = 'PASTE-YOUR-SECRET-KEY-HERE'
os.environ['DJANGO_ALLOWED_HOSTS'] = 'USERNAME.pythonanywhere.com'

from django.core.wsgi import get_wsgi_application
application = get_wsgi_application()
```

Click **Save**.

### 8. Static files and uploads
Back on the **Web** tab, in **Static files**, add two entries:

| URL | Directory |
|---|---|
| `/static/` | `/home/USERNAME/snippet-share/snippet_share_project/staticfiles` |
| `/media/` | `/home/USERNAME/snippet-share/snippet_share_project/media` |

### 9. Turn on HTTPS
In **Security**, set **Force HTTPS** to **Enabled**. Login only works over HTTPS.

### 10. Start it
Click the green **Reload** button at the top, then open `https://USERNAME.pythonanywhere.com`.

---

## Updating the live site after you change something

**On your computer:**

```powershell
cd frontend
npm run build          # only needed if you changed the React code
cd ..
git add -A
git commit -m "Describe your change"
git push
```

**On PythonAnywhere** (in a Bash console):

```bash
workon snipenv
cd ~/snippet-share
git pull
cd snippet_share_project
pip install -r requirements.txt
python manage.py migrate
python manage.py collectstatic --noinput
```

Then click **Reload** on the Web tab.

---

## If something goes wrong

The **Web** tab has links to the **error log** and **server log**. The newest
errors are at the bottom.

| What you see | Usual cause |
|---|---|
| "Something went wrong" page / error 500 | Read the error log. Often a typo in the WSGI file. |
| `ImproperlyConfigured: Set the DJANGO_SECRET_KEY…` | The secret key line in the WSGI file is missing or empty. |
| `DisallowedHost` / "Bad Request (400)" | `DJANGO_ALLOWED_HOSTS` in the WSGI file doesn't match your site address. |
| Can't log in or post, error 403 | You're on `http://`, not `https://`. Turn on Force HTTPS (step 9). |
| Site has no styling / admin looks plain | Run `collectstatic` again and check the `/static/` mapping (step 8). |
| The site shows the text "This is the Snippet-Share API server" | `frontend/dist` is missing: run `npm run build` locally, commit and push, then `git pull` on the server. |

## Free plan notes
- PythonAnywhere asks you to log in and click **"Run until 3 months from today"** on the
  Web tab every 3 months, or the site is switched off.
- Disk space is limited (512 MB), and uploaded files count toward it.
