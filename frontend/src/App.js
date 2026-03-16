import React, { useEffect } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import ApplySeller from "./components/ApplySeller";
import Chatbot from "./components/Chatbot";
import HomeScreen from "./components/HomeScreen";
import DetailScreen from "./components/DetailScreen";
import SellerDashboard from "./components/SellerDashboard";
import SignIn from "./components/SignIn";
import SignUp from "./components/SignUp";
import DashboardPage from "./components/DashboardPage";
import UserProfile from "./components/UserProfile";
import UserScreen from "./components/UserScreen";
import { loadMe, logout } from "./redux/actions/authActions";

function ProtectedRoute({ children }) {
  const { user } = useSelector((state) => state.auth);
  if (!user) return <Navigate to="/signin" replace />;
  return children;
}

function AdminRoute({ children }) {
  const { user } = useSelector((state) => state.auth);
  if (!user) return <Navigate to="/signin" replace />;
  if (user.role !== "ADMIN") return <Navigate to="/" replace />;
  return children;
}

function SellerRoute({ children }) {
  const { user } = useSelector((state) => state.auth);
  if (!user) return <Navigate to="/signin" replace />;
  if (user.role !== "SELLER") return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(loadMe());
  }, [dispatch]);

  return (
    <div>
      <nav className="navbar">
        <h1>Tire & Alignment Services</h1>
        <div className="links">
          <Link to="/">Services</Link>
          {!user && <Link to="/signin">Login</Link>}
          {!user && <Link to="/signup">Register</Link>}
          {user?.role === "USER" && <Link to="/apply-seller">Apply Seller</Link>}
          {user?.role === "SELLER" && <Link to="/seller/dashboard">Seller Dashboard</Link>}
          {user?.role === "ADMIN" && <Link to="/admin/users">User Management</Link>}
          {user && <Link to="/profile">Profile</Link>}
          {user && <Link to="/dashboard">Dashboard</Link>}
          {user && (
            <button type="button" className="link-button" onClick={() => dispatch(logout())}>
              Logout
            </button>
          )}
        </div>
      </nav>

      <main className="page-wrap">
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/services/:id" element={<DetailScreen />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/login" element={<Navigate to="/signin" replace />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/register" element={<Navigate to="/signup" replace />} />
          <Route
            path="/apply-seller"
            element={
              <ProtectedRoute>
                <ApplySeller />
              </ProtectedRoute>
            }
          />
          <Route
            path="/seller/dashboard"
            element={
              <SellerRoute>
                <SellerDashboard />
              </SellerRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <AdminRoute>
                <UserScreen />
              </AdminRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <UserProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
        </Routes>
        <Chatbot />
      </main>
    </div>
  );
}
