import secrets
import string

from rest_framework import serializers
from rest_framework.validators import UniqueValidator

from .models import Snip, alphanumeric

CODE_ALPHABET = string.ascii_letters + string.digits


def generate_link_code(length=8):
    """Make a random code that no other snippet uses yet."""
    while True:
        code = ''.join(secrets.choice(CODE_ALPHABET) for _ in range(length))
        if not Snip.objects.filter(link_code=code).exists():
            return code


class SnipSerializer(serializers.ModelSerializer):
    """Turns a Snip into JSON for the React app, and checks new snippets."""

    author = serializers.CharField(
        source='author.username', read_only=True, default=None)
    lang_label = serializers.CharField(
        source='get_lang_display', read_only=True)
    is_owner = serializers.SerializerMethodField()
    link_code = serializers.CharField(
        max_length=8,
        required=False,
        allow_blank=True,
        validators=[
            alphanumeric,
            UniqueValidator(
                queryset=Snip.objects.all(),
                message='This secret code is already taken. Try another one.',
            ),
        ],
        help_text='Leave empty to get a random code.',
    )

    class Meta:
        model = Snip
        fields = [
            'link_code', 'title', 'text', 'lang', 'lang_label',
            'author', 'is_owner', 'created_at', 'updated_at',
        ]
        read_only_fields = ['created_at', 'updated_at']

    def get_is_owner(self, snip):
        request = self.context.get('request')
        return bool(
            request
            and request.user.is_authenticated
            and snip.author_id == request.user.id
        )

    def validate_title(self, value):
        return value.strip() or 'Untitled'

    def validate_text(self, value):
        if not value.strip():
            raise serializers.ValidationError('Please paste some code.')
        return value

    def create(self, validated_data):
        if not validated_data.get('link_code'):
            validated_data['link_code'] = generate_link_code()
        return super().create(validated_data)
