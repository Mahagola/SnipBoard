from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register('snips', views.SnipViewSet, basename='snip')

urlpatterns = [
    path('languages/', views.languages, name='languages'),
    path('', include(router.urls)),
]
