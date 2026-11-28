import os
import tempfile
import unittest
from unittest.mock import Mock, patch


os.environ.setdefault("PAYMENTS_DB_PATH", os.path.join(tempfile.gettempdir(), "wanderlust-import.sqlite3"))

import app as payment_app


class PaymentApiTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        os.environ["PAYMENTS_DB_PATH"] = os.path.join(self.temp_dir.name, "payments.sqlite3")
        os.environ["MPESA_ENV"] = "sandbox"
        os.environ["MPESA_CONSUMER_KEY"] = "sandbox-key"
        os.environ["MPESA_CONSUMER_SECRET"] = "sandbox-secret"
        os.environ["MPESA_SHORTCODE"] = "174379"
        os.environ["MPESA_PASSKEY"] = "sandbox-passkey"
        os.environ["MPESA_CALLBACK_URL"] = "https://sandbox-callback.example.test/api/mpesa/callback"
        os.environ["CONTACT_RECIPIENT"] = "travel@example.test"
        os.environ["SMTP_HOST"] = "smtp.example.test"
        os.environ["SMTP_PORT"] = "587"
        os.environ["SMTP_USERNAME"] = "site@example.test"
        os.environ["SMTP_PASSWORD"] = "smtp-test-password"
        os.environ["SMTP_FROM"] = "site@example.test"
        os.environ["SMTP_USE_TLS"] = "true"
        os.environ["SMTP_USE_SSL"] = "false"
        os.environ["OPENAI_API_KEY"] = ""
        os.environ["OPENAI_MODEL"] = "gpt-4o-mini"
        payment_app.init_database()
        payment_app.app.config["TESTING"] = True
        self.client = payment_app.app.test_client()
        payment_app._request_times.clear()

    def tearDown(self):
        self.temp_dir.cleanup()

    @patch.object(payment_app.requests, "post")
    @patch.object(payment_app.requests, "get")
    def test_sandbox_stk_request_stores_no_phone_and_status_is_verified(self, mock_get, mock_post):
        token_response = Mock()
        token_response.json.return_value = {"access_token": "sandbox-token"}
        mock_get.return_value = token_response
        stk_response = Mock()
        stk_response.json.return_value = {
            "ResponseCode": "0",
            "CheckoutRequestID": "ws_CO_test_001",
            "MerchantRequestID": "merchant_test_001",
        }
        query_response = Mock()
        query_response.json.return_value = {"ResponseCode": "0", "ResultCode": "0"}
        mock_post.side_effect = [stk_response, query_response]

        start = self.client.post(
            "/api/mpesa/stk-push",
            json={"phoneNumber": "0712345678", "reference": "wildlife-safaris"},
        )

        self.assertEqual(start.status_code, 202)
        self.assertEqual(start.json["amountKes"], 1)
        stk_payload = mock_post.call_args_list[0].kwargs["json"]
        self.assertEqual(stk_payload["PartyA"], "254712345678")
        self.assertEqual(stk_payload["Amount"], 1)
        self.assertEqual(stk_payload["CallBackURL"], os.environ["MPESA_CALLBACK_URL"])

        callback = self.client.post(
            "/api/mpesa/callback",
            json={"Body": {"stkCallback": {"CheckoutRequestID": "ws_CO_test_001", "ResultCode": 0}}},
        )
        self.assertEqual(callback.status_code, 200)
        self.assertEqual(callback.json["status"], "verification_pending")
        with payment_app._database() as connection:
            before_verification = connection.execute(
                "SELECT status FROM payments WHERE checkout_request_id = ?",
                ("ws_CO_test_001",),
            ).fetchone()
        self.assertEqual(before_verification["status"], "pending")

        status = self.client.get("/api/mpesa/status/ws_CO_test_001")
        self.assertEqual(status.status_code, 200)
        self.assertEqual(status.json["status"], "completed")

        with payment_app._database() as connection:
            row = connection.execute(
                "SELECT reference, amount_kes, status FROM payments WHERE checkout_request_id = ?",
                ("ws_CO_test_001",),
            ).fetchone()
        self.assertEqual(tuple(row), ("wildlife-safaris", 1, "completed"))

    @patch.object(payment_app.requests, "get")
    @patch.object(payment_app.requests, "post")
    def test_invalid_phone_is_rejected_without_contacting_provider(self, mock_post, mock_get):
        response = self.client.post(
            "/api/mpesa/stk-push",
            json={"phoneNumber": "not-a-phone", "reference": "bali"},
        )
        self.assertEqual(response.status_code, 400)
        mock_get.assert_not_called()
        mock_post.assert_not_called()

    @patch.object(payment_app.requests, "get")
    @patch.object(payment_app.requests, "post")
    def test_live_environment_is_refused(self, mock_post, mock_get):
        os.environ["MPESA_ENV"] = "production"
        response = self.client.post(
            "/api/mpesa/stk-push",
            json={"phoneNumber": "0712345678", "reference": "bali"},
        )
        self.assertEqual(response.status_code, 503)
        mock_get.assert_not_called()
        mock_post.assert_not_called()

    @patch.object(payment_app.requests, "get")
    @patch.object(payment_app.requests, "post")
    def test_incomplete_credentials_do_not_call_daraja(self, mock_post, mock_get):
        os.environ["MPESA_PASSKEY"] = ""
        response = self.client.post(
            "/api/mpesa/stk-push",
            json={"phoneNumber": "0712345678", "reference": "bali"},
        )
        self.assertEqual(response.status_code, 503)
        mock_get.assert_not_called()
        mock_post.assert_not_called()

    @patch.object(payment_app.requests, "get")
    @patch.object(payment_app.requests, "post")
    def test_failed_status_query_never_marks_payment_completed(self, mock_post, mock_get):
        token_response = Mock()
        token_response.json.return_value = {"access_token": "sandbox-token"}
        mock_get.return_value = token_response
        query_response = Mock()
        query_response.json.return_value = {"ResponseCode": "1", "ResultCode": "0"}
        mock_post.return_value = query_response
        with payment_app._database() as connection:
            connection.execute(
                """
                INSERT INTO payments
                    (checkout_request_id, merchant_request_id, reference, amount_kes, status, created_at)
                VALUES (?, ?, ?, ?, 'pending', ?)
                """,
                ("ws_CO_test_002", "merchant_test_002", "bali", 1, "2026-11-28T00:00:00+00:00"),
            )

        response = self.client.get("/api/mpesa/status/ws_CO_test_002")
        self.assertEqual(response.status_code, 502)
        with payment_app._database() as connection:
            payment = connection.execute(
                "SELECT status FROM payments WHERE checkout_request_id = ?",
                ("ws_CO_test_002",),
            ).fetchone()
        self.assertEqual(payment["status"], "pending")

    def test_public_site_does_not_serve_secrets_or_python_sources(self):
        with self.client.get("/.env") as response:
            self.assertEqual(response.status_code, 404)
        with self.client.get("/app.py") as response:
            self.assertEqual(response.status_code, 404)
        with self.client.get("/Booking.html") as response:
            self.assertEqual(response.status_code, 200)
        with self.client.get("/About.html") as response:
            self.assertEqual(response.status_code, 200)
        with self.client.get("/Contact.html") as response:
            self.assertEqual(response.status_code, 200)
        with self.client.get("/react-pages.js") as response:
            self.assertEqual(response.status_code, 200)
        with self.client.get("/assistant.js") as response:
            self.assertEqual(response.status_code, 200)


class ContactAndAssistantTests(unittest.TestCase):
    def setUp(self):
        os.environ["CONTACT_EMAIL_PROVIDER"] = "smtp"
        os.environ["CONTACT_RECIPIENT"] = "travel@example.test"
        os.environ["SMTP_HOST"] = "smtp.example.test"
        os.environ["SMTP_PORT"] = "587"
        os.environ["SMTP_USERNAME"] = "site@example.test"
        os.environ["SMTP_PASSWORD"] = "smtp-test-password"
        os.environ["SMTP_FROM"] = "site@example.test"
        os.environ["SMTP_USE_TLS"] = "true"
        os.environ["SMTP_USE_SSL"] = "false"
        os.environ["RESEND_API_KEY"] = ""
        os.environ["RESEND_FROM"] = "onboarding@resend.dev"
        os.environ["OPENAI_API_KEY"] = ""
        os.environ["OPENAI_MODEL"] = "gpt-4o-mini"
        payment_app.app.config["TESTING"] = True
        self.client = payment_app.app.test_client()
        payment_app._request_times.clear()

    @patch.object(payment_app.smtplib, "SMTP")
    def test_contact_form_delivers_email_with_reply_to(self, mock_smtp):
        smtp = mock_smtp.return_value.__enter__.return_value
        smtp.send_message.return_value = {}
        response = self.client.post(
            "/api/contact",
            json={
                "name": "A Traveler",
                "email": "traveler@example.test",
                "subject": "Planning a safari",
                "message": "I would like to learn about your safari trips.",
            },
        )

        self.assertEqual(response.status_code, 202)
        smtp.starttls.assert_called_once()
        smtp.login.assert_called_once_with("site@example.test", "smtp-test-password")
        sent_email = smtp.send_message.call_args.args[0]
        self.assertEqual(sent_email["To"], "travel@example.test")
        self.assertEqual(sent_email["Reply-To"], "traveler@example.test")
        self.assertIn("A Traveler", sent_email.get_content())

    @patch.object(payment_app.smtplib, "SMTP")
    def test_contact_form_rejects_header_injection(self, mock_smtp):
        response = self.client.post(
            "/api/contact",
            json={
                "name": "A Traveler",
                "email": "traveler@example.test",
                "subject": "Hello\r\nBcc: attacker@example.test",
                "message": "I would like to learn about your safari trips.",
            },
        )
        self.assertEqual(response.status_code, 400)
        mock_smtp.assert_not_called()

    @patch.object(payment_app.smtplib, "SMTP")
    def test_contact_form_reports_missing_mail_credentials(self, mock_smtp):
        os.environ["SMTP_PASSWORD"] = ""
        response = self.client.post(
            "/api/contact",
            json={
                "name": "A Traveler",
                "email": "traveler@example.test",
                "subject": "Planning a safari",
                "message": "I would like to learn about your safari trips.",
            },
        )
        self.assertEqual(response.status_code, 503)
        mock_smtp.assert_not_called()

    @patch.object(payment_app.requests, "post")
    @patch.object(payment_app.smtplib, "SMTP")
    def test_contact_form_sends_via_resend_https_api(self, mock_smtp, mock_post):
        os.environ["CONTACT_EMAIL_PROVIDER"] = "resend"
        os.environ["RESEND_API_KEY"] = "test-resend-key"
        mock_post.return_value.json.return_value = {"id": "email-test-id"}

        response = self.client.post(
            "/api/contact",
            json={
                "name": "A Traveler",
                "email": "traveler@example.test",
                "subject": "Planning a safari",
                "message": "I would like to learn about your safari trips.",
            },
        )

        self.assertEqual(response.status_code, 202)
        self.assertEqual(mock_post.call_args.args[0], "https://api.resend.com/emails")
        self.assertEqual(mock_post.call_args.kwargs["headers"]["Authorization"], "Bearer test-resend-key")
        self.assertEqual(mock_post.call_args.kwargs["json"]["to"], ["travel@example.test"])
        self.assertEqual(mock_post.call_args.kwargs["json"]["reply_to"], "traveler@example.test")
        mock_smtp.assert_not_called()

    @patch.object(payment_app.requests, "post")
    def test_resend_contact_reports_missing_api_key(self, mock_post):
        os.environ["CONTACT_EMAIL_PROVIDER"] = "resend"
        response = self.client.post(
            "/api/contact",
            json={
                "name": "A Traveler",
                "email": "traveler@example.test",
                "subject": "Planning a safari",
                "message": "I would like to learn about your safari trips.",
            },
        )
        self.assertEqual(response.status_code, 503)
        mock_post.assert_not_called()

    @patch.object(payment_app.requests, "post")
    def test_assistant_sends_chat_to_openai_and_returns_answer(self, mock_post):
        os.environ["OPENAI_API_KEY"] = "test-openai-key"
        mock_post.return_value.json.return_value = {
            "choices": [{"message": {"content": "We offer wildlife safari experiences."}}],
        }

        response = self.client.post(
            "/api/assistant/chat",
            json={"messages": [{"role": "user", "content": "What experiences do you offer?"}]},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json["answer"], "We offer wildlife safari experiences.")
        sent_request = mock_post.call_args
        self.assertEqual(sent_request.args[0], "https://api.openai.com/v1/chat/completions")
        self.assertEqual(sent_request.kwargs["headers"]["Authorization"], "Bearer test-openai-key")
        self.assertEqual(sent_request.kwargs["json"]["model"], "gpt-4o-mini")
        self.assertEqual(sent_request.kwargs["json"]["messages"][0]["role"], "system")

    @patch.object(payment_app.requests, "post")
    def test_assistant_rejects_invalid_history_without_calling_provider(self, mock_post):
        response = self.client.post(
            "/api/assistant/chat",
            json={"messages": [{"role": ["user"], "content": "Hello"}]},
        )
        self.assertEqual(response.status_code, 400)
        mock_post.assert_not_called()

    @patch.object(payment_app.requests, "post")
    def test_assistant_reports_missing_api_key(self, mock_post):
        response = self.client.post(
            "/api/assistant/chat",
            json={"messages": [{"role": "user", "content": "Hello"}]},
        )
        self.assertEqual(response.status_code, 503)
        mock_post.assert_not_called()


if __name__ == "__main__":
    unittest.main()
