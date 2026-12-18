"""
URL map for the whole Django project.

  /admin/        Django's admin site
  /api/          JSON API used by the React app (see snip_app/urls.py)
  /api/auth/     sign up / log in / log out (see accounts/urls.py)
  /api/uploads/  file uploads (see fileupload/urls.py)
  /media/        uploaded files (only while DEBUG is on; the live server
                 serves them itself, see DEPLOY.md)
  anything else  the React website (from frontend/dist, after `npm run build`)
"""
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import HttpResponse
from django.urls import include, path, re_path
from django.views.decorators.csrf import ensure_csrf_cookie

INDEX_HTML = settings.FRONTEND_DIST / 'index.html'


@ensure_csrf_cookie
def frontend(request):
    """Send the React app's page; React then shows the right screen for the URL."""
    if INDEX_HTML.exists():
        return HttpResponse(INDEX_HTML.read_text(encoding='utf-8'))
    return HttpResponse(
        'This is the Snippet-Share API server. While developing, open the website at '
        'http://localhost:5173/ (run "npm run dev" in the frontend folder). '
        'To serve the website from Django, run "npm run build" in the frontend folder.',
        content_type='text/plain',
    )


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/uploads/', include('fileupload.urls')),
    path('api/', include('snip_app.urls')),
]
urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
urlpatterns += [
    re_path(r'^(?!api/|admin/|media/|static/).*$', frontend),
]
