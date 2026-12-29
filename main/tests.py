import json
from unittest.mock import patch

from django.test import TestCase
from django.urls import reverse

from .models import ChatSession, CustomUser


class WebChatEndpointTests(TestCase):
    def setUp(self):
        self.user = CustomUser.objects.create_user(
            username='test-lawyer',
            email='test@example.com',
            password='safe-password-123',
        )
        self.session = ChatSession.objects.create(user=self.user)
        self.client.force_login(self.user)

    def test_message_updates_title_and_session_timestamp(self):
        previous_update = self.session.updated_at

        with patch('main.views.ai_assistant.get_ai_response', return_value='Türkmenistanyň kanunyna görä…'):
            response = self.client.post(
                reverse('api_send_message', args=[self.session.id]),
                data=json.dumps({'message': 'Zähmet şertnamasy barada maslahat gerek'}),
                content_type='application/json',
            )

        self.assertEqual(response.status_code, 200)
        self.session.refresh_from_db()
        self.assertEqual(self.session.title, 'Zähmet şertnamasy barada masla...')
        self.assertGreater(self.session.updated_at, previous_update)
        self.assertEqual(self.session.messages.count(), 2)

    def test_malformed_json_returns_a_clear_client_error(self):
        response = self.client.post(
            reverse('api_send_message', args=[self.session.id]),
            data='{not valid json',
            content_type='application/json',
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()['error'], 'Invalid JSON body')

# Create your tests here.
