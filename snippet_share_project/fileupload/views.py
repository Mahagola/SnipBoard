import os

from rest_framework import permissions, serializers
from rest_framework.generics import ListCreateAPIView
from rest_framework.parsers import FormParser, MultiPartParser

from .models import Upload

MAX_UPLOAD_MB = 5

# Files a browser would open as a web page (and run scripts in) when someone
# visits the link. Since uploads are served from the same site, such a page
# could act as the logged-in visitor, so they're not allowed.
BLOCKED_EXTENSIONS = {
    '.html', '.htm', '.xhtml', '.shtml', '.svg', '.svgz',
    '.xml', '.xsl', '.xslt', '.mht', '.mhtml',
}


class UploadSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    url = serializers.SerializerMethodField()

    class Meta:
        model = Upload
        fields = ['id', 'file', 'name', 'url', 'uploaded_at']
        extra_kwargs = {'file': {'write_only': True}}

    def get_name(self, upload):
        return os.path.basename(upload.file.name)

    def get_url(self, upload):
        # A path like /media/uploads/x.txt; the React app adds its own address.
        return upload.file.url

    def validate_file(self, file):
        extension = os.path.splitext(file.name)[1].lower()
        if extension in BLOCKED_EXTENSIONS:
            raise serializers.ValidationError(
                f'{extension} files can\'t be uploaded. '
                'Paste the code as a snippet instead, or zip the file.')
        if file.size > MAX_UPLOAD_MB * 1024 * 1024:
            raise serializers.ValidationError(
                f'Files can be at most {MAX_UPLOAD_MB} MB.')
        return file


class UploadListCreate(ListCreateAPIView):
    """
    GET  /api/uploads/   your last 50 uploads
    POST /api/uploads/   upload a file (form field "file"), login required
    """

    serializer_class = UploadSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        return Upload.objects.filter(owner=self.request.user)[:50]

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)
