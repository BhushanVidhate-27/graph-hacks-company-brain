"""Operator-configured SMTP. Credentials never leave the server."""
import os
import smtplib
import ssl
from email.message import EmailMessage


def configured() -> bool:
    return bool(os.getenv("HELIO_SMTP_HOST") and os.getenv("HELIO_SMTP_FROM"))


def send(to: str, subject: str, body: str, *, reply_to: str | None = None) -> None:
    if not configured():
        raise RuntimeError("Email delivery is not configured.")
    message = EmailMessage()
    message["From"] = os.environ["HELIO_SMTP_FROM"]
    message["To"] = to
    message["Subject"] = subject
    if reply_to:
        message["Reply-To"] = reply_to
    message.set_content(body)
    use_ssl = os.getenv("HELIO_SMTP_SSL", "0") == "1"
    port = int(os.getenv("HELIO_SMTP_PORT", "465" if use_ssl else "587"))
    context = ssl.create_default_context()
    client = smtplib.SMTP_SSL(os.environ["HELIO_SMTP_HOST"], port, timeout=15, context=context) if use_ssl else smtplib.SMTP(os.environ["HELIO_SMTP_HOST"], port, timeout=15)
    with client:
        if not use_ssl:
            client.starttls(context=context)
        user = os.getenv("HELIO_SMTP_USERNAME")
        if user:
            client.login(user, os.getenv("HELIO_SMTP_PASSWORD", ""))
        client.send_message(message)
