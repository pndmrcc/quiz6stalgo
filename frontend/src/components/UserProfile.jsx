import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchOrderHistory } from "../redux/actions/orderActions";
import { fetchProfile } from "../redux/actions/profileActions";

export default function UserProfile() {
  const dispatch = useDispatch();
  const { profile, loading: profileLoading, error: profileError } = useSelector((state) => state.profile);
  const { orders, loading: ordersLoading, error: ordersError } = useSelector((state) => state.orders);

  useEffect(() => {
    dispatch(fetchProfile());
    dispatch(fetchOrderHistory());
  }, [dispatch]);

  return (
    <section className="section card">
      <h2>User Profile</h2>

      {profileLoading && <p>Loading profile...</p>}
      {profileError && <p>{profileError}</p>}

      {profile && (
        <div className="section">
          <p>
            <strong>First Name:</strong> {profile.first_name}
          </p>
          <p>
            <strong>Last Name:</strong> {profile.last_name}
          </p>
          <p>
            <strong>Email:</strong> {profile.email}
          </p>
          <p>
            <strong>Location:</strong> {profile.location}
          </p>
        </div>
      )}

      <h3>My Orders</h3>
      {ordersLoading && <p>Loading orders...</p>}
      {ordersError && <p>{ordersError}</p>}

      <table className="table">
        <thead>
          <tr>
            <th>Service</th>
            <th>Price Paid</th>
            <th>Date Purchased</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td>{order.service_name}</td>
              <td>${Number(order.price_paid).toFixed(2)}</td>
              <td>{new Date(order.date_purchased).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
