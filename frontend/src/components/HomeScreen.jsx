import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { listServices } from "../redux/actions/serviceActions";

const fallbackServices = [
  {
    id: "fallback-1",
    service_name: "Wheel Alignment",
    description: "Correct steering pull and uneven tire wear with a full alignment check.",
    duration_of_service: "45 minutes",
    price: "35.00",
    rating: "4.9",
    sample_image:
      "https://images.unsplash.com/photo-1549399542-7e82138bc2c5?auto=format&fit=crop&w=900&q=60"
  },
  {
    id: "fallback-2",
    service_name: "Tire Rotation & Balancing",
    description: "Improve tire lifespan and reduce vibration with rotation and balancing.",
    duration_of_service: "40 minutes",
    price: "28.00",
    rating: "4.8",
    sample_image:
      "https://images.unsplash.com/photo-1486754735734-325b5831c3ad?auto=format&fit=crop&w=900&q=60"
  },
  {
    id: "fallback-3",
    service_name: "Brake & Suspension Safety Check",
    description: "Inspect brakes, shocks, and suspension components for safer driving.",
    duration_of_service: "30 minutes",
    price: "20.00",
    rating: "4.7",
    sample_image:
      "https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=900&q=60"
  }
];

export default function HomeScreen() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { services, loading, error } = useSelector((state) => state.serviceList);

  useEffect(() => {
    dispatch(listServices());
  }, [dispatch]);

  const visibleServices = services.length > 0 ? services : fallbackServices;

  return (
    <>
      <section className="home-hero">
        <div className="home-hero-overlay">
          <div className="home-hero-content">
            <h2>Services</h2>
            <p>
              Need tire or alignment support? Browse services from trusted experts and book the one that fits your
              needs.
            </p>
            <span>Home / Services</span>
          </div>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Find The Right Service</h2>
        {loading && <p>Loading services...</p>}
        {error && <p>Showing sample services while backend data is unavailable.</p>}
        {!loading && !error && services.length === 0 && <p>Showing sample services.</p>}

        <div className="grid">
          {visibleServices.map((service) => {
            const serviceName = service.service_name || service.title || "Service";
            const description = service.description || "No description available.";
            const rating = service.rating ?? "N/A";
            const sampleImage =
              service.sample_image ||
              "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=60";
            const canOpenDetails = typeof service.id === "number";

            return (
              <article
                key={service.id}
                className="card service-card"
                role="button"
                tabIndex={0}
                onClick={() => {
                  if (canOpenDetails) navigate(`/services/${service.id}`);
                }}
                onKeyDown={(event) => {
                  if ((event.key === "Enter" || event.key === " ") && canOpenDetails) {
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
                {!canOpenDetails && <p className="muted">Sample preview</p>}
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
