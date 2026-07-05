import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { register } from "../features/auth/authSlice.js";

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "Employee",
    department: "",
    designation: ""
  });

  async function handleSubmit(event) {
    event.preventDefault();
    const result = await dispatch(register(form));
    if (result.meta.requestStatus === "fulfilled") navigate("/dashboard");
  }

  return (
    <main className="auth-page">
      <form className="auth-card wide" onSubmit={handleSubmit}>
        <div className="auth-brand">Employee Task Management System</div>
        <h1>Create account</h1>
        {error && <div className="alert">{error}</div>}
        <div className="grid two">
          <label>Full Name<input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required /></label>
          <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>
          <label>Confirm Password<input type="password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required /></label>
          <label>Role<select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option>Employee</option><option>Admin</option></select></label>
          <label>Department<input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></label>
          <label>Designation<input value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} /></label>
        </div>
        <button className="primary-btn" disabled={loading}>{loading ? "Creating..." : "Register"}</button>
        <span className="auth-link">Already registered? <Link to="/login">Login</Link></span>
      </form>
    </main>
  );
}
