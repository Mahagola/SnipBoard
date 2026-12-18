from django.db.models import Q
from rest_framework import mixins, permissions, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from .models import LANGUAGE_CHOICES, Snip
from .serializers import SnipSerializer

DEFAULT_LIMIT = 50
MAX_LIMIT = 200


class IsAuthorOrReadOnly(permissions.BasePermission):
    """Anyone can read or create; only the author can delete."""

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return (
            request.user.is_authenticated
            and obj.author_id == request.user.id
        )


class SnipViewSet(
    mixins.ListModelMixin,
    mixins.CreateModelMixin,
    mixins.RetrieveModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    """
    GET    /api/snips/            list snippets (?search=..., ?limit=...)
    POST   /api/snips/            create a snippet
    GET    /api/snips/<code>/     one snippet
    DELETE /api/snips/<code>/     delete (author only)
    """

    serializer_class = SnipSerializer
    permission_classes = [IsAuthorOrReadOnly]
    lookup_field = 'link_code'
    lookup_value_regex = '[0-9a-zA-Z]+'

    def get_queryset(self):
        return Snip.objects.select_related('author')

    def filter_queryset(self, queryset):
        if self.action != 'list':
            return queryset
        search = self.request.query_params.get('search', '').strip()
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) | Q(link_code__icontains=search)
            )
        try:
            limit = int(self.request.query_params.get('limit', DEFAULT_LIMIT))
        except ValueError:
            limit = DEFAULT_LIMIT
        return queryset[:max(1, min(limit, MAX_LIMIT))]

    def perform_create(self, serializer):
        user = self.request.user
        serializer.save(author=user if user.is_authenticated else None)


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def languages(request):
    """GET /api/languages/ - the list for the language dropdown."""
    return Response([
        {'value': value, 'label': label} for value, label in LANGUAGE_CHOICES
    ])
