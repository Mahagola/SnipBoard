from django.contrib import admin

from .models import Snip


@admin.register(Snip)
class SnipAdmin(admin.ModelAdmin):
    list_display = ('link_code', 'title', 'lang', 'author', 'updated_at')
    search_fields = ('link_code', 'title')
    list_filter = ('lang',)
