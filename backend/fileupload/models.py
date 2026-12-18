from django.conf import settings
from django.db import models


class Upload(models.Model):
    file = models.FileField(upload_to='uploads')
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='uploads',
    )
    uploaded_at = models.DateTimeField(auto_now_add=True, null=True)

    class Meta:
        ordering = ['-uploaded_at', '-id']

    def __str__(self):
        return self.file.name
