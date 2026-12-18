import json

from django.contrib.auth.models import User
from django.test import Client, TestCase


class AuthApiTests(TestCase):
    def post(self, url, data, client=None):
        client = client or self.client
        return client.post(url, json.dumps(data), content_type='application/json')

    def test_signup_logs_in(self):
        res = self.post('/api/auth/signup/', {
            'username': 'carol', 'password': 'Str0ng-pass!', 'confirm_password': 'Str0ng-pass!'})
        self.assertEqual(res.status_code, 201)
        me = self.client.get('/api/auth/me/').json()
        self.assertEqual(me['user']['username'], 'carol')

    def test_signup_errors(self):
        User.objects.create_user('dave', password='x')
        cases = [
            {'username': '', 'password': 'Str0ng-pass!', 'confirm_password': 'Str0ng-pass!'},
            {'username': 'DAVE', 'password': 'Str0ng-pass!', 'confirm_password': 'Str0ng-pass!'},
            {'username': 'erin', 'password': 'Str0ng-pass!', 'confirm_password': 'different'},
            {'username': 'erin', 'password': '123', 'confirm_password': '123'},
        ]
        for data in cases:
            res = self.post('/api/auth/signup/', data)
            self.assertEqual(res.status_code, 400, data)
            self.assertIn('errors', res.json())

    def test_login_and_logout(self):
        User.objects.create_user('frank', password='Str0ng-pass!')
        bad = self.post('/api/auth/login/', {'username': 'frank', 'password': 'wrong'})
        self.assertEqual(bad.status_code, 400)
        ok = self.post('/api/auth/login/', {'username': 'frank', 'password': 'Str0ng-pass!'})
        self.assertEqual(ok.json()['user']['username'], 'frank')
        self.post('/api/auth/logout/', {})
        self.assertIsNone(self.client.get('/api/auth/me/').json()['user'])

    def test_logout_get_is_not_a_crash(self):
        self.assertEqual(self.client.get('/api/auth/logout/').status_code, 405)

    def test_csrf_is_required(self):
        client = Client(enforce_csrf_checks=True)
        res = self.post('/api/auth/login/', {'username': 'x', 'password': 'y'}, client)
        self.assertEqual(res.status_code, 403)
        client.get('/api/auth/me/')  # sets the csrftoken cookie
        token = client.cookies['csrftoken'].value
        res = client.post('/api/auth/login/', json.dumps({'username': 'x', 'password': 'y'}),
                          content_type='application/json', HTTP_X_CSRFTOKEN=token)
        self.assertEqual(res.status_code, 400)  # passed CSRF, wrong password
