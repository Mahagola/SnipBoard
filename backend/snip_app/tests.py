from django.contrib.auth.models import User
from rest_framework.test import APITestCase

from .models import Snip


class SnipApiTests(APITestCase):
    def setUp(self):
        self.alice = User.objects.create_user('alice', password='pw-alice-123!')
        self.bob = User.objects.create_user('bob', password='pw-bob-123!')

    def create(self, **data):
        payload = {'title': 'Hello', 'text': 'print(1)', 'lang': 'python'}
        payload.update(data)
        return self.client.post('/api/snips/', payload, format='json')

    def test_logged_out_user_can_create(self):
        res = self.create(link_code='abc123')
        self.assertEqual(res.status_code, 201, res.data)
        self.assertIsNone(Snip.objects.get(link_code='abc123').author)

    def test_user_can_create_many_snippets(self):
        self.client.force_authenticate(self.alice)
        self.assertEqual(self.create(link_code='one').status_code, 201)
        self.assertEqual(self.create(link_code='two').status_code, 201)
        self.assertEqual(self.alice.snips.count(), 2)

    def test_author_comes_from_login_not_request_body(self):
        self.client.force_authenticate(self.alice)
        self.create(link_code='mine', author='bob')
        self.assertEqual(Snip.objects.get(link_code='mine').author, self.alice)

    def test_empty_code_gets_random_code(self):
        res = self.create(link_code='')
        self.assertEqual(res.status_code, 201)
        self.assertRegex(res.data['link_code'], r'^[0-9a-zA-Z]{8}$')

    def test_bad_input_returns_400_not_crash(self):
        self.create(link_code='taken')
        self.assertEqual(self.create(link_code='taken').status_code, 400)
        self.assertEqual(self.create(link_code='has-dash').status_code, 400)
        self.assertEqual(self.create(link_code='waytoolong').status_code, 400)
        self.assertEqual(self.create(text='   ').status_code, 400)
        self.assertEqual(self.create(lang='nope').status_code, 400)

    def test_detail_and_404(self):
        self.create(link_code='abc')
        res = self.client.get('/api/snips/abc/')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data['lang_label'], 'Python')
        self.assertEqual(self.client.get('/api/snips/missing/').status_code, 404)

    def test_search_by_title_or_code(self):
        self.create(link_code='aaa', title='Binary search')
        self.create(link_code='bbb', title='Other')
        codes = [s['link_code'] for s in self.client.get('/api/snips/?search=binary').data]
        self.assertEqual(codes, ['aaa'])
        codes = [s['link_code'] for s in self.client.get('/api/snips/?search=bb').data]
        self.assertEqual(codes, ['bbb'])

    def test_only_author_can_delete(self):
        self.client.force_authenticate(self.alice)
        self.create(link_code='del')
        self.client.force_authenticate(self.bob)
        self.assertEqual(self.client.delete('/api/snips/del/').status_code, 403)
        self.client.force_authenticate(None)
        self.assertEqual(self.client.delete('/api/snips/del/').status_code, 403)
        self.client.force_authenticate(self.alice)
        self.assertEqual(self.client.delete('/api/snips/del/').status_code, 204)
        self.assertFalse(Snip.objects.filter(link_code='del').exists())

    def test_is_owner_flag(self):
        self.client.force_authenticate(self.alice)
        self.create(link_code='own')
        self.assertTrue(self.client.get('/api/snips/own/').data['is_owner'])
        self.client.force_authenticate(self.bob)
        self.assertFalse(self.client.get('/api/snips/own/').data['is_owner'])

    def test_languages_endpoint(self):
        res = self.client.get('/api/languages/')
        self.assertIn({'value': 'cpp', 'label': 'C++'}, res.data)
