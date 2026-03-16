import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PayPalButtons, PayPalScriptProvider } from "@paypal/react-paypal-js";
import api from "../api";
import { listServices } from "../redux/actions/serviceActions";

export default function HomePage() {
  const dispatch = useDispatch();
  const { services, loading, error } = useSelector((state) => state.serviceList);
  const { user } = useSelector((state) => state.auth);
  const [selectedService, setSelectedService] = useState(null);
  const [paypalClientId, setPaypalClientId] = useState("");
  const [pageError, setPageError] = useState("");

  useEffect(() => {
    dispatch(listServices());
    api
      .get("/payments/config/")
      .then((res) => setPaypalClientId(res.data.clientId || ""))
      .catch(() => {
        setPageError("Backend is unreachable. Start Django server at http://localhost:8000.");
      });
  }, [dispatch]);

  return (
    <div>
      <section className="section">
        <h2>Available Services</h2>
        {loading && <p>Loading services...</p>}
        {error && <p>{error}</p>}
        {pageError && <p>{pageError}</p>}
        <div className="grid">
          {services.map((service) => (
            <article className="card" key={service.id}>
              <h3>{service.title}</h3>
              <p className="muted">{service.category}</p>
              <p>{service.description}</p>
              <p>
                Seller: <strong>{service.seller_name}</strong>
              </p>
              <p>
                Price: <strong>${Number(service.price).toFixed(2)}</strong>
              </p>
              {user && (
                <button type="button" onClick={() => setSelectedService(service)}>
                  Pay with PayPal
                </button>
              )}
            </article>
          ))}
        </div>
      </section>

      {selectedService && paypalClientId && (
        <section className="section card">
          <h3>Checkout: {selectedService.title}</h3>
          <p>Total: ${Number(selectedService.price).toFixed(2)}</p>
          <PayPalScriptProvider options={{ clientId: paypalClientId, currency: "USD" }}>
            <PayPalButtons
              createOrder={async () => {
                const { data } = await api.post("/payments/create-order/", {
                  service_id: selectedService.id
                });
                return data.orderID;
              }}
              onApprove={async (data) => {
                await api.post("/payments/capture-order/", {
                  paypal_order_id: data.orderID
                });
                window.alert("Payment completed successfully.");
                setSelectedService(null);
              }}
              onError={() => {
                window.alert("PayPal payment failed.");
              }}
            />
          </PayPalScriptProvider>
          <button type="button" className="secondary" onClick={() => setSelectedService(null)}>
            Cancel
          </button>
        </section>
      )}
    </div>
  );
}
