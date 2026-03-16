import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { PayPalButtons, PayPalScriptProvider } from "@paypal/react-paypal-js";
import api from "../api";

export default function DetailScreen() {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [paypalClientId, setPaypalClientId] = useState("");
  const [showCheckout, setShowCheckout] = useState(false);
  const [paymentError, setPaymentError] = useState("");

  useEffect(() => {
    async function fetchService() {
      try {
        setLoading(true);
        setError("");
        const [serviceResponse, configResponse] = await Promise.all([
          api.get(`/services/${id}/`),
          api.get("/payments/config/")
        ]);
        const { data } = serviceResponse;
        setService(data);
        setPaypalClientId(configResponse.data.clientId || "");
      } catch (_error) {
        setError("Failed to load service details.");
      } finally {
        setLoading(false);
      }
    }

    fetchService();
  }, [id]);

  if (loading) return <p>Loading service details...</p>;
  if (error) return <p>{error}</p>;
  if (!service) return <p>Service not found.</p>;

  const serviceName = service.service_name || service.title || "Service";
  const description = service.description || "No description available.";
  const rating = service.rating ?? "N/A";
  const price = service.price ?? "N/A";
  const durationOfService = service.duration_of_service || "Not specified";
  const expertName = service.name_of_the_expert || service.seller_name || "Not specified";
  const sampleImage =
    service.sample_image ||
    "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1000&q=60";

  const handleStartPurchase = () => {
    if (!localStorage.getItem("accessToken")) {
      window.alert("Please login first before purchasing.");
      return;
    }
    setPaymentError("");
    setShowCheckout(true);
  };

  return (
    <section className="section card">
      <Link to="/">Back to Home</Link>
      <h2>{serviceName}</h2>
      <img src={sampleImage} alt={serviceName} className="service-image" />
      <p>{description}</p>
      <p>
        <strong>Rating:</strong> {rating}
      </p>
      <p>
        <strong>Price:</strong> {price === "N/A" ? "N/A" : `$${Number(price).toFixed(2)}`}
      </p>
      <p>
        <strong>Duration:</strong> {durationOfService}
      </p>
      <p>
        <strong>Expert:</strong> {expertName}
      </p>

      <button type="button" onClick={handleStartPurchase}>
        Purchase with PayPal
      </button>

      {paymentError && <p>{paymentError}</p>}

      {showCheckout && paypalClientId && (
        <div className="section">
          <PayPalScriptProvider options={{ clientId: paypalClientId, currency: "USD" }}>
            <PayPalButtons
              createOrder={async () => {
                const { data } = await api.post("/payments/create-order/", {
                  service_id: service.id
                });
                return data.orderID;
              }}
              onApprove={async (data) => {
                await api.post("/payments/capture-order/", {
                  paypal_order_id: data.orderID
                });
                window.alert("Payment completed successfully.");
                setShowCheckout(false);
              }}
              onError={() => {
                setPaymentError("PayPal payment failed. Please try again.");
              }}
            />
          </PayPalScriptProvider>
          <button type="button" className="secondary" onClick={() => setShowCheckout(false)}>
            Cancel Payment
          </button>
        </div>
      )}
    </section>
  );
}
