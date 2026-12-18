"""
Sign up / log in / log out for the React app.

These are plain Django views that read and return JSON. Django's CSRF
protection applies to every POST, so the React app sends the CSRF token
it gets from the `csrftoken` cookie (set by the `me` view).
"""
import json

from django.contrib import auth
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.http import JsonResponse
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_POST


def _user_json(user):
    if user.is_authenticated:
        return {'username': user.username}
    return None


def _read_json(request):
    try:
        data = json.loads(request.body or b'{}')
    except json.JSONDecodeError:
        return {}
    return data if isinstance(data, dict) else {}


@require_GET
@ensure_csrf_cookie
def me(request):
    """GET /api/auth/me/ - who is logged in (also sets the CSRF cookie)."""
    return JsonResponse({'user': _user_json(request.user)})


@require_POST
def signup(request):
    """POST /api/auth/signup/ {username, password, confirm_password}"""
    data = _read_json(request)
    username = str(data.get('username', '')).strip()
    password = str(data.get('password', ''))
    confirm = str(data.get('confirm_password', ''))

    errors = {}
    if not username:
        errors['username'] = ['Please choose a username.']
    else:
        try:
            User.username_validator(username)
        except ValidationError as e:
            errors['username'] = list(e.messages)
        if 'username' not in errors and User.objects.filter(
                username__iexact=username).exists():
            errors['username'] = ['That username is already taken.']

    if password != confirm:
        errors['confirm_password'] = ['Passwords must match.']
    else:
        try:
            validate_password(password, user=User(username=username))
        except ValidationError as e:
            errors['password'] = list(e.messages)

    if errors:
        return JsonResponse({'errors': errors}, status=400)

    user = User.objects.create_user(username=username, password=password)
    auth.login(request, user)
    return JsonResponse({'user': _user_json(user)}, status=201)


@require_POST
def login(request):
    """POST /api/auth/login/ {username, password}"""
    data = _read_json(request)
    user = auth.authenticate(
        request,
        username=str(data.get('username', '')).strip(),
        password=str(data.get('password', '')),
    )
    if user is None:
        return JsonResponse(
            {'errors': {'non_field_errors': ['Username or password is incorrect.']}},
            status=400,
        )
    auth.login(request, user)
    return JsonResponse({'user': _user_json(user)})


@require_POST
def logout(request):
    """POST /api/auth/logout/"""
    auth.logout(request)
    return JsonResponse({'user': None})
