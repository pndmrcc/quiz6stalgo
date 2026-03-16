import React, { useState } from "react";
import api from "../api";

export default function ApplySeller() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submitHandler = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      setLoading(true);
      const { data } = await api.post("/applications/apply/");
      setMessage(data.message || "Application submitted and waiting for admin approval.");
    } catch (apiError) {
      setError(apiError.response?.data?.detail || "Failed to submit application.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section card">
      <h2>Apply as Seller</h2>
      <p>If approved by admin, your account will be upgraded to Seller.</p>
      <form onSubmit={submitHandler} className="form">
        <button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit Application"}
        </button>
      </form>
      {message && <p>{message}</p>}
      {error && <p>{error}</p>}
    </section>
  );
}
