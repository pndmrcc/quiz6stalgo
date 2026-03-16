import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

function getApiErrorMessage(error) {
  const data = error?.response?.data;
  if (!data) return "Registration failed.";
  if (typeof data.detail === "string") return data.detail;

  const firstKey = Object.keys(data)[0];
  if (!firstKey) return "Registration failed.";

  const firstValue = data[firstKey];
  if (Array.isArray(firstValue) && firstValue.length) {
    return `${firstKey}: ${firstValue[0]}`;
  }

  if (typeof firstValue === "string") {
    return `${firstKey}: ${firstValue}`;
  }

  return "Registration failed.";
}

export default function SignUp() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    email: "",
    username: "",
    phone_number: "",
    first_name: "",
    last_name: "",
    location: "",
    gender: "",
    password: "",
    confirm_password: ""
  });

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const submitHandler = async (event) => {
    event.preventDefault();
    setError("");

    const requiredFields = [
      "email",
      "username",
      "phone_number",
      "first_name",
      "last_name",
      "location",
      "gender",
      "password",
      "confirm_password"
    ];

    for (const field of requiredFields) {
      if (!String(form[field] || "").trim()) {
        setError(`${field} is required.`);
        return;
      }
    }

    if (form.password !== form.confirm_password) {
      setError("password and confirm_password must match.");
      return;
    }

    try {
      setLoading(true);
      await api.post("/auth/register/", {
        email: form.email,
        username: form.username,
        phone_number: form.phone_number,
        first_name: form.first_name,
        last_name: form.last_name,
        location: form.location,
        gender: form.gender,
        password: form.password
      });

      navigate("/signin");
    } catch (apiError) {
      setError(getApiErrorMessage(apiError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section card">
      <h2>Sign Up</h2>
      <form className="form" onSubmit={submitHandler}>
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
        <input name="username" placeholder="Username" value={form.username} onChange={handleChange} required />
        <input
          name="phone_number"
          placeholder="Phone number"
          value={form.phone_number}
          onChange={handleChange}
          required
        />
        <input
          name="first_name"
          placeholder="First name"
          value={form.first_name}
          onChange={handleChange}
          required
        />
        <input name="last_name" placeholder="Last name" value={form.last_name} onChange={handleChange} required />
        <input name="location" placeholder="Location" value={form.location} onChange={handleChange} required />
        <select name="gender" value={form.gender} onChange={handleChange} required>
          <option value="">Select gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>
        <input
          name="password"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
        />
        <input
          name="confirm_password"
          type="password"
          placeholder="Confirm password"
          value={form.confirm_password}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Sign Up"}
        </button>
        {error && <p>{error}</p>}
      </form>

      <p className="muted">
        Already have an account? <Link to="/signin">Go to Sign In</Link>
      </p>
    </section>
  );
}
