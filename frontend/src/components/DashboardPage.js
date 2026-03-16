import React, { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import api from "../api";

export default function DashboardPage() {
  const { user } = useSelector((state) => state.auth);
  const [applicationNote, setApplicationNote] = useState("");
  const [myApplications, setMyApplications] = useState([]);
  const [myServices, setMyServices] = useState([]);
  const [adminApplications, setAdminApplications] = useState([]);
  const [users, setUsers] = useState([]);
  const [serviceForm, setServiceForm] = useState({
    title: "",
    description: "",
    category: "",
    price: ""
  });
  const [merchantId, setMerchantId] = useState(user.paypal_merchant_id || "");
  const [pageError, setPageError] = useState("");

  const loadData = useCallback(async () => {
    try {
      setPageError("");

      if (user.role === "USER") {
        const { data } = await api.get("/applications/me/");
        setMyApplications(data);
      }

      if (["SELLER", "ADMIN"].includes(user.role)) {
        const { data } = await api.get("/services/mine/");
        setMyServices(data);
      }

      if (user.role === "ADMIN") {
        const [appRes, userRes] = await Promise.all([
          api.get("/admin/seller-applications/?status=PENDING"),
          api.get("/admin/users/")
        ]);
        setAdminApplications(appRes.data);
        setUsers(userRes.data);
      }
    } catch (_error) {
      setPageError("Backend is unreachable or request failed. Please check Django server and login again.");
    }
  }, [user.role]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const applySeller = async (event) => {
    event.preventDefault();
    try {
      await api.post("/applications/seller/", { motivation: applicationNote });
      window.alert("Application submitted.");
      setApplicationNote("");
      loadData();
    } catch (error) {
      window.alert(error.response?.data?.detail || "Failed to submit application.");
    }
  };

  const createService = async (event) => {
    event.preventDefault();
    try {
      await api.post("/services/", serviceForm);
      setServiceForm({ title: "", description: "", category: "", price: "" });
      loadData();
    } catch (error) {
      window.alert(error.response?.data?.detail || "Failed to create service.");
    }
  };

  const updateProfile = async (event) => {
    event.preventDefault();
    try {
      await api.patch("/auth/me/", { paypal_merchant_id: merchantId });
      window.alert("PayPal merchant ID updated.");
    } catch (error) {
      window.alert(error.response?.data?.detail || "Failed to update merchant ID.");
    }
  };

  const removeService = async (id) => {
    try {
      await api.delete(`/services/${id}/manage/`);
      loadData();
    } catch (error) {
      window.alert(error.response?.data?.detail || "Failed to remove service.");
    }
  };

  const reviewApplication = async (id, action) => {
    try {
      await api.patch(`/admin/seller-applications/${id}/`, { action });
      loadData();
    } catch (error) {
      window.alert(error.response?.data?.detail || "Failed to review application.");
    }
  };

  return (
    <div>
      <section className="section card">
        <h2>Dashboard</h2>
        <p>
          Logged in as <strong>{user.username}</strong> ({user.role})
        </p>
        {pageError && <p>{pageError}</p>}
      </section>

      {user.role === "USER" && (
        <section className="section card">
          <h3>Apply to Become a Seller</h3>
          <form className="form" onSubmit={applySeller}>
            <textarea
              value={applicationNote}
              onChange={(e) => setApplicationNote(e.target.value)}
              placeholder="Tell admin why you want to be a seller"
            />
            <button type="submit">Submit Application</button>
          </form>

          <h4>My Applications</h4>
          {myApplications.map((app) => (
            <p key={app.id}>
              #{app.id} - {app.status}
            </p>
          ))}
        </section>
      )}

      {["SELLER", "ADMIN"].includes(user.role) && (
        <section className="section card">
          <h3>Payment Profile</h3>
          <form className="form" onSubmit={updateProfile}>
            <input
              placeholder="PayPal Merchant ID"
              value={merchantId}
              onChange={(e) => setMerchantId(e.target.value)}
            />
            <button type="submit" className="secondary">
              Save Payment Profile
            </button>
          </form>

          <h3>Create Service</h3>
          <form className="form" onSubmit={createService}>
            <input
              placeholder="Title"
              value={serviceForm.title}
              onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })}
              required
            />
            <textarea
              placeholder="Description"
              value={serviceForm.description}
              onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
              required
            />
            <input
              placeholder="Category"
              value={serviceForm.category}
              onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
              required
            />
            <input
              type="number"
              step="0.01"
              placeholder="Price"
              value={serviceForm.price}
              onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
              required
            />
            <button type="submit">Create Service</button>
          </form>

          <h4>My Services</h4>
          <div className="grid">
            {myServices.map((service) => (
              <div className="card" key={service.id}>
                <h4>{service.title}</h4>
                <p>{service.description}</p>
                <p>${Number(service.price).toFixed(2)}</p>
                <button className="danger" type="button" onClick={() => removeService(service.id)}>
                  Remove
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {user.role === "ADMIN" && (
        <section className="section card">
          <h3>Admin Seller Applications</h3>
          <div className="grid">
            {adminApplications.map((app) => (
              <article className="card" key={app.id}>
                <p>
                  User: {app.user.username} ({app.user.email})
                </p>
                <p>{app.motivation}</p>
                <div className="row">
                  <button onClick={() => reviewApplication(app.id, "APPROVE")}>Approve</button>
                  <button className="danger" onClick={() => reviewApplication(app.id, "REJECT")}>Reject</button>
                </div>
              </article>
            ))}
          </div>

          <h3>Users</h3>
          {users.map((item) => (
            <p key={item.id}>
              {item.username} - {item.role}
            </p>
          ))}
        </section>
      )}
    </div>
  );
}
