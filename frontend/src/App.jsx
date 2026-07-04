import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";

import Login from "./pages/Login";
import Home from "./pages/Home";
import Notifications from "./pages/Notifications";
import Requests from "./pages/Requests";
import Finance from "./pages/Finance";
import Profile from "./pages/Profile";
import HomeInformation from "./pages/HomeInformation";
import ManageUsers from "./pages/admin/ManageUsers";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<Home />} />
            <Route path="/home-information" element={<HomeInformation />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/requests" element={<Requests />} />
            <Route path="/finance" element={<Finance />} />
            <Route path="/profile" element={<Profile />} />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute roles={["admin"]}>
                  <ManageUsers />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
