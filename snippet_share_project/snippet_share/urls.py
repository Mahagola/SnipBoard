"""
URL map for the whole Django project.

  /admin/        Django's admin site
  /api/          JSON API used by the React app (see snip_app/urls.py)
  /api/auth/     sign up / log in / log out (see accounts/urls.py)
  /api/uploads/  file uploads (see fileupload/urls.py)
  /media/        uploaded files (only while DEBUG is on)
"""
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import HttpResponse
from django.urls import include, path


def home(request):
    return HttpResponse(
        'This is the Snippet-Share API server. '
        'Open the website at http://localhost:5173/ (run "npm run dev" in the frontend folder).',
        content_type='text/plain',
    )


urlpatterns = [
    path('', home),
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/uploads/', include('fileupload.urls')),
    path('api/', include('snip_app.urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
