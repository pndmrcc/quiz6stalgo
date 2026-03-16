import React, { useEffect, useState } from "react";
import api from "../api";

export default function UserScreen() {
  const [tab, setTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [applications, setApplications] = useState([]);
  const [error, setError] = useState("");

  const [editingUser, setEditingUser] = useState(null);
  const [showDeclineModal, setShowDeclineModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [declineReason, setDeclineReason] = useState("");
  const [merchantId, setMerchantId] = useState("");

  const loadUsers = async () => {
    try {
      const { data } = await api.get("/users/admin/users/");
      setUsers(data);
    } catch (apiError) {
      setError(apiError.response?.data?.detail || "Failed to load users.");
    }
  };

  const loadApplications = async () => {
    try {
      const { data } = await api.get("/applications/admin/list/");
      setApplications(data);
    } catch (apiError) {
      setError(apiError.response?.data?.detail || "Failed to load applications.");
    }
  };

  useEffect(() => {
    loadUsers();
    loadApplications();
  }, []);

  const updateUser = async () => {
    try {
      await api.patch(`/users/admin/users/${editingUser.id}/`, {
        first_name: editingUser.first_name,
        last_name: editingUser.last_name,
        email: editingUser.email
      });
      setEditingUser(null);
      loadUsers();
    } catch (apiError) {
      setError(apiError.response?.data?.detail || "Failed to update user.");
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    try {
      await api.delete(`/users/admin/users/${id}/`);
      loadUsers();
    } catch (apiError) {
      setError(apiError.response?.data?.detail || "Failed to delete user.");
    }
  };

  const openDecline = (application) => {
    setSelectedApplication(application);
    setDeclineReason("");
    setShowDeclineModal(true);
  };

  const openApprove = (application) => {
    setSelectedApplication(application);
    setMerchantId("");
    setShowApproveModal(true);
  };

  const submitDecline = async () => {
    try {
      await api.post(`/applications/admin/${selectedApplication.id}/review/`, {
        action: "decline",
        decline_reason: declineReason
      });
      setShowDeclineModal(false);
      setSelectedApplication(null);
      loadApplications();
    } catch (apiError) {
      setError(apiError.response?.data?.detail || "Failed to decline application.");
    }
  };

  const submitApprove = async () => {
    try {
      await api.post(`/applications/admin/${selectedApplication.id}/review/`, {
        action: "approve",
        merchant_id: merchantId
      });
      setShowApproveModal(false);
      setSelectedApplication(null);
      loadApplications();
      loadUsers();
    } catch (apiError) {
      setError(apiError.response?.data?.detail || "Failed to approve application.");
    }
  };

  return (
    <section className="section card">
      <h2>Admin User Management</h2>
      {error && <p>{error}</p>}

      <div className="row">
        <button type="button" className={tab === "users" ? "" : "secondary"} onClick={() => setTab("users")}>
          Users
        </button>
        <button
          type="button"
          className={tab === "applications" ? "" : "secondary"}
          onClick={() => setTab("applications")}
        >
          Seller Applications
        </button>
      </div>

      {tab === "users" && (
        <table className="table">
          <thead>
            <tr>
              <th>First Name</th>
              <th>Last Name</th>
              <th>Email</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.first_name}</td>
                <td>{user.last_name}</td>
                <td>{user.email}</td>
                <td>
                  <div className="row">
                    <button type="button" className="secondary" onClick={() => setEditingUser({ ...user })}>
                      Edit
                    </button>
                    <button type="button" className="danger" onClick={() => deleteUser(user.id)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {tab === "applications" && (
        <table className="table">
          <thead>
            <tr>
              <th>User</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => (
              <tr key={app.id}>
                <td>{`${app.user.first_name} ${app.user.last_name}`.trim() || app.user.email}</td>
                <td>{app.status}</td>
                <td>
                  <div className="row">
                    <button type="button" onClick={() => openApprove(app)} disabled={app.status !== "PENDING"}>
                      Approve
                    </button>
                    <button
                      type="button"
                      className="danger"
                      onClick={() => openDecline(app)}
                      disabled={app.status !== "PENDING"}
                    >
                      Decline
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {editingUser && (
        <div className="modal-backdrop">
          <div className="modal card">
            <h3>Edit User</h3>
            <input
              value={editingUser.first_name || ""}
              onChange={(e) => setEditingUser({ ...editingUser, first_name: e.target.value })}
              placeholder="First name"
            />
            <input
              value={editingUser.last_name || ""}
              onChange={(e) => setEditingUser({ ...editingUser, last_name: e.target.value })}
              placeholder="Last name"
            />
            <input
              type="email"
              value={editingUser.email || ""}
              onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
              placeholder="Email"
            />
            <div className="row">
              <button type="button" onClick={updateUser}>
                Save
              </button>
              <button type="button" className="secondary" onClick={() => setEditingUser(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeclineModal && (
        <div className="modal-backdrop">
          <div className="modal card">
            <h3>Decline Application</h3>
            <textarea
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              placeholder="Enter decline reason"
            />
            <div className="row">
              <button type="button" className="danger" onClick={submitDecline}>
                Confirm Decline
              </button>
              <button type="button" className="secondary" onClick={() => setShowDeclineModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showApproveModal && (
        <div className="modal-backdrop">
          <div className="modal card">
            <h3>Approve Application</h3>
            <input
              value={merchantId}
              onChange={(e) => setMerchantId(e.target.value)}
              placeholder="Enter merchant_id"
            />
            <div className="row">
              <button type="button" onClick={submitApprove}>
                Confirm Approve
              </button>
              <button type="button" className="secondary" onClick={() => setShowApproveModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
