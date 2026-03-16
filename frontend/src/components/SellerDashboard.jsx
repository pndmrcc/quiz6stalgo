import React, { useEffect, useState } from "react";
import api from "../api";

const initialForm = {
  service_name: "",
  description: "",
  price: "",
  duration_of_service: "",
  sample_image: ""
};

export default function SellerDashboard() {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const loadServices = async () => {
    try {
      const { data } = await api.get("/services/manage/");
      setServices(data);
    } catch (apiError) {
      setError(apiError.response?.data?.detail || "Failed to load services.");
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const submitHandler = async (event) => {
    event.preventDefault();
    setError("");

    try {
      if (editingId) {
        await api.put(`/services/manage/${editingId}/`, form);
      } else {
        await api.post("/services/manage/", form);
      }
      setForm(initialForm);
      setEditingId(null);
      loadServices();
    } catch (apiError) {
      setError(apiError.response?.data?.detail || "Failed to save service.");
    }
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setForm({
      service_name: item.service_name,
      description: item.description,
      price: item.price,
      duration_of_service: item.duration_of_service,
      sample_image: item.sample_image || ""
    });
  };

  const removeService = async (id) => {
    if (!window.confirm("Delete this service?")) return;
    try {
      await api.delete(`/services/manage/${id}/`);
      loadServices();
    } catch (apiError) {
      setError(apiError.response?.data?.detail || "Failed to delete service.");
    }
  };

  return (
    <section className="section card">
      <h2>Seller Dashboard</h2>
      <form className="form" onSubmit={submitHandler}>
        <input
          placeholder="Service name"
          value={form.service_name}
          onChange={(e) => setForm({ ...form, service_name: e.target.value })}
          required
        />
        <textarea
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          required
        />
        <input
          type="number"
          step="0.01"
          placeholder="Price"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
          required
        />
        <input
          placeholder="Duration of service"
          value={form.duration_of_service}
          onChange={(e) => setForm({ ...form, duration_of_service: e.target.value })}
          required
        />
        <input
          placeholder="Sample image URL"
          value={form.sample_image}
          onChange={(e) => setForm({ ...form, sample_image: e.target.value })}
        />
        <button type="submit">{editingId ? "Update Service" : "Add Service"}</button>
      </form>

      {error && <p>{error}</p>}

      <h3>Your Services</h3>
      <div className="grid">
        {services.map((item) => (
          <article className="card" key={item.id}>
            <h4>{item.service_name}</h4>
            <p>{item.description}</p>
            <p>${Number(item.price).toFixed(2)}</p>
            <p>{item.duration_of_service}</p>
            <div className="row">
              <button type="button" className="secondary" onClick={() => startEdit(item)}>
                Edit
              </button>
              <button type="button" className="danger" onClick={() => removeService(item.id)}>
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
