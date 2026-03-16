import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { listServices } from "../redux/actions/serviceActions";

export default function HomeScreen() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { services, loading, error } = useSelector((state) => state.serviceList);

  useEffect(() => {
    dispatch(listServices());
  }, [dispatch]);

  return (
    <section className="section">
      <h2>Services</h2>
      {loading && <p>Loading services...</p>}
      {error && <p>{error}</p>}

      <div className="grid">
        {services.map((service) => {
          const serviceName = service.service_name || service.title || "Service";
          const description = service.description || "No description available.";
          const rating = service.rating ?? "N/A";
          const sampleImage =
            service.sample_image ||
            "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=60";

          return (
            <article
              key={service.id}
              className="card service-card"
              role="button"
              tabIndex={0}
              onClick={() => navigate(`/services/${service.id}`)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  navigate(`/services/${service.id}`);
                }
              }}
            >
              <img src={sampleImage} alt={serviceName} className="service-image" />
              <h3>{serviceName}</h3>
              <p>{description}</p>
              <p>
                <strong>Rating:</strong> {rating}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
