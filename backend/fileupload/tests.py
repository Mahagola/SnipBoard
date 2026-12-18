import shutil
import tempfile

from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from rest_framework.test import APITestCase

TEMP_MEDIA = tempfile.mkdtemp()


@override_settings(MEDIA_ROOT=TEMP_MEDIA)
class UploadApiTests(APITestCase):
    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(TEMP_MEDIA, ignore_errors=True)
        super().tearDownClass()

    def setUp(self):
        self.user = User.objects.create_user('uploader', password='pw-123-abc!')

    def test_login_required(self):
        f = SimpleUploadedFile('a.txt', b'hi')
        self.assertEqual(self.client.post('/api/uploads/', {'file': f}).status_code, 403)

    def test_upload_and_list(self):
        self.client.force_authenticate(self.user)
        res = self.client.post('/api/uploads/', {'file': SimpleUploadedFile('a.txt', b'hi')})
        self.assertEqual(res.status_code, 201, res.data)
        self.assertEqual(res.data['url'], '/media/uploads/a.txt')
        listed = self.client.get('/api/uploads/').data
        self.assertEqual([u['name'] for u in listed], ['a.txt'])

    def test_web_page_files_are_blocked(self):
        self.client.force_authenticate(self.user)
        for name in ['page.html', 'PAGE.HTM', 'logo.svg']:
            f = SimpleUploadedFile(name, b'<script>alert(1)</script>')
            self.assertEqual(self.client.post('/api/uploads/', {'file': f}).status_code, 400, name)

    def test_size_limit(self):
        self.client.force_authenticate(self.user)
        big = SimpleUploadedFile('big.bin', b'0' * (5 * 1024 * 1024 + 1))
        self.assertEqual(self.client.post('/api/uploads/', {'file': big}).status_code, 400)
