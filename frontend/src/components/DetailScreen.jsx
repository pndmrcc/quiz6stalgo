import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api";

export default function DetailScreen() {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchService() {
      try {
        setLoading(true);
        setError("");
        const { data } = await api.get(`/services/${id}/`);
        setService(data);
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
  const sampleImage =
    service.sample_image ||
    "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1000&q=60";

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
        <strong>Service ID:</strong> {service.id}
      </p>
    </section>
  );
}
