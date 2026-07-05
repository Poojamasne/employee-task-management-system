import { createBrowserRouter, Navigate } from "react-router-dom";
import AppLayout from "../components/AppLayout.jsx";
import ProtectedRoute from "../components/ProtectedRoute.jsx";
import Dashboard from "../pages/Dashboard.jsx";
import Employees from "../pages/Employees.jsx";
import Login from "../pages/Login.jsx";
import Register from "../pages/Register.jsx";
import Reports from "../pages/Reports.jsx";
import Tasks from "../pages/Tasks.jsx";

export const router = createBrowserRouter([
  { path: "/login", element: <Login /> },
  { path: "/register", element: <Register /> },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: "dashboard", element: <Dashboard /> },
      { path: "employees", element: <Employees /> },
      { path: "tasks", element: <Tasks /> },
      { path: "reports", element: <Reports /> }
    ]
  }
]);
