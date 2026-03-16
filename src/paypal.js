const axios = require("axios");

const baseURL = process.env.PAYPAL_BASE_URL || "https://api-m.sandbox.paypal.com";

async function getAccessToken() {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("PayPal credentials are missing. Add PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET in .env");
  }

  const tokenResponse = await axios.post(
    `${baseURL}/v1/oauth2/token`,
    "grant_type=client_credentials",
    {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      auth: {
        username: clientId,
        password: clientSecret
      }
    }
  );

  return tokenResponse.data.access_token;
}

async function createOrder(amountValue, description) {
  const accessToken = await getAccessToken();

  const response = await axios.post(
    `${baseURL}/v2/checkout/orders`,
    {
      intent: "CAPTURE",
      purchase_units: [
        {
          description,
          amount: {
            currency_code: "USD",
            value: amountValue.toFixed(2)
          }
        }
      ]
    },
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json"
      }
    }
  );

  return response.data;
}

async function captureOrder(paypalOrderId) {
  const accessToken = await getAccessToken();

  const response = await axios.post(
    `${baseURL}/v2/checkout/orders/${paypalOrderId}/capture`,
    {},
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json"
      }
    }
  );

  return response.data;
}

module.exports = {
  createOrder,
  captureOrder
};
