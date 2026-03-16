from decimal import Decimal

from django.conf import settings
from paypalcheckoutsdk.core import PayPalHttpClient, SandboxEnvironment, LiveEnvironment
from paypalcheckoutsdk.orders import OrdersCreateRequest, OrdersCaptureRequest


def _build_client():
    if not settings.PAYPAL_CLIENT_ID or not settings.PAYPAL_CLIENT_SECRET:
        raise ValueError("PayPal credentials are missing in backend environment variables.")

    if settings.PAYPAL_MODE == "live":
        env = LiveEnvironment(client_id=settings.PAYPAL_CLIENT_ID, client_secret=settings.PAYPAL_CLIENT_SECRET)
    else:
        env = SandboxEnvironment(client_id=settings.PAYPAL_CLIENT_ID, client_secret=settings.PAYPAL_CLIENT_SECRET)
    return PayPalHttpClient(env)


def create_paypal_order(amount: Decimal, description: str, merchant_id: str):
    client = _build_client()
    request = OrdersCreateRequest()
    request.prefer("return=representation")
    request.request_body(
        {
            "intent": "CAPTURE",
            "purchase_units": [
                {
                    "description": description,
                    "payee": {"merchant_id": merchant_id},
                    "amount": {
                        "currency_code": "USD",
                        "value": f"{amount:.2f}",
                    },
                }
            ],
        }
    )
    response = client.execute(request)
    return response.result


def capture_paypal_order(paypal_order_id: str):
    client = _build_client()
    request = OrdersCaptureRequest(paypal_order_id)
    request.request_body({})
    response = client.execute(request)
    return response.result
