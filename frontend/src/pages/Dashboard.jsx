import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import api from "../api/client.js";
import StatCard from "../components/StatCard.jsx";

export default function Dashboard() {
  const { user } = useSelector((state) => state.auth);
  const [stats, setStats] = useState({});

  useEffect(() => {
    api.get("/auth/dashboard").then(({ data }) => setStats(data));
  }, []);

  const adminCards = [
    ["Total Employees", stats.totalEmployees],
    ["Total Tasks", stats.totalTasks],
    ["Completed Tasks", stats.completedTasks],
    ["Pending Tasks", stats.pendingTasks]
  ];

  const employeeCards = [
    ["My Tasks", stats.myTasks],
    ["Completed", stats.completedTasks],
    ["Pending", stats.pendingTasks],
    ["Overdue", stats.overdueTasks]
  ];

  return (
    <section>
      <div className="section-heading">
        <h2>{user?.role} Dashboard</h2>
        <p>Current task and employee summary.</p>
      </div>
      <div className="stats-grid">
        {(user?.role === "Admin" ? adminCards : employeeCards).map(([label, value]) => (
          <StatCard key={label} label={label} value={value} />
        ))}
      </div>
    </section>
  );
}

