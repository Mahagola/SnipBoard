from django.urls import path

from .views import UploadListCreate

urlpatterns = [
    path('', UploadListCreate.as_view(), name='uploads'),
]
