import { useEffect, useState } from "react";
import { Download, FileSpreadsheet, FileText, BarChart3, PieChart, Users, CheckCircle, Clock, AlertCircle } from "lucide-react";
import api from "../api/client.js";

export default function Reports() {
  const [type, setType] = useState("completed");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    inProgress: 0
  });

  useEffect(() => {
    setLoading(true);
    api.get("/reports", { params: { type } })
      .then(({ data }) => {
        setRows(data.report);
        // Calculate summary statistics
        const stats = {
          total: data.report.length,
          completed: data.report.filter(r => r.status === "Completed").length,
          pending: data.report.filter(r => r.status === "Pending").length,
          inProgress: data.report.filter(r => r.status === "In Progress").length
        };
        setSummary(stats);
      })
      .finally(() => setLoading(false));
  }, [type]);

  function download(format) {
    const token = JSON.parse(localStorage.getItem("task_manager_auth") || "null")?.token;
    const url = `http://localhost:5000/api/reports?type=${type}&format=${format}`;
    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => response.blob())
      .then((blob) => {
        const href = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = href;
        link.download = `${type}-tasks.${format === "xlsx" ? "xlsx" : "csv"}`;
        link.click();
        URL.revokeObjectURL(href);
      });
  }

  const getStatusColor = (status) => {
    const colors = {
      "Pending": "status-pending",
      "In Progress": "status-in-progress",
      "Completed": "status-completed"
    };
    return colors[status] || "status-pending";
  };

  const getPriorityColor = (priority) => {
    const colors = {
      "Low": "priority-low",
      "Medium": "priority-medium",
      "High": "priority-high"
    };
    return colors[priority] || "priority-medium";
  };

  const getReportTypeLabel = () => {
    const labels = {
      "completed": "Completed Tasks",
      "pending": "Pending Tasks",
      "employee": "Employee-wise Tasks"
    };
    return labels[type] || "Tasks";
  };

  const getReportIcon = () => {
    const icons = {
      "completed": <CheckCircle size={20} />,
      "pending": <Clock size={20} />,
      "employee": <Users size={20} />
    };
    return icons[type] || <BarChart3 size={20} />;
  };

  return (
    <section className="reports-container">
      <div className="reports-header">
        <div className="reports-header-left">
          <div className="reports-header-icon">
            <BarChart3 size={28} />
          </div>
          <div>
            <h2>Reports & Analytics</h2>
            <p>Generate and export task reports for analysis</p>
          </div>
        </div>
        <div className="reports-actions">
          <button className="export-btn csv-btn" onClick={() => download("csv")}>
            <FileText size={16} />
            Export CSV
          </button>
          <button className="export-btn excel-btn" onClick={() => download("xlsx")}>
            <FileSpreadsheet size={16} />
            Export Excel
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="reports-summary">
        <div className="summary-card">
          <div className="summary-icon total">
            <BarChart3 size={20} />
          </div>
          <div className="summary-content">
            <span className="summary-label">Total Tasks</span>
            <span className="summary-value">{summary.total}</span>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-icon completed">
            <CheckCircle size={20} />
          </div>
          <div className="summary-content">
            <span className="summary-label">Completed</span>
            <span className="summary-value">{summary.completed}</span>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-icon in-progress">
            <AlertCircle size={20} />
          </div>
          <div className="summary-content">
            <span className="summary-label">In Progress</span>
            <span className="summary-value">{summary.inProgress}</span>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-icon pending">
            <Clock size={20} />
          </div>
          <div className="summary-content">
            <span className="summary-label">Pending</span>
            <span className="summary-value">{summary.pending}</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="reports-toolbar">
        <div className="report-type-selector">
          <div className="selector-label">
            {getReportIcon()}
            <span>Report Type</span>
          </div>
          <select 
            value={type} 
            onChange={(event) => setType(event.target.value)}
            className="report-select"
          >
            <option value="completed">Completed Tasks</option>
            <option value="pending">Pending Tasks</option>
            <option value="employee">Employee-wise Tasks</option>
          </select>
        </div>
        <div className="report-info">
          <span className="report-count">{rows.length} records found</span>
          <span className="report-type-badge">{getReportTypeLabel()}</span>
        </div>
      </div>

      {/* Table */}
      <div className="table-wrap report-table-wrap">
        <table>
          <thead>
            <tr>
              <th>Task Title</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Start Date</th>
              <th>Due Date</th>
              <th>Assigned To</th>
              <th>Department</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7">
                  <div className="loading-state">
                    <div className="spinner"></div>
                    <span>Loading report data...</span>
                  </div>
                </td>
              </tr>
            ) : rows.map((row) => (
              <tr key={`${row.id}-${row.employeeEmail}`} className="report-row">
                <td>
                  <div className="task-cell">
                    <span className="task-title-text">{row.title}</span>
                  </div>
                </td>
                <td>
                  <span className={`priority-badge ${getPriorityColor(row.priority)}`}>
                    {row.priority}
                  </span>
                </td>
                <td>
                  <span className={`status-badge ${getStatusColor(row.status)}`}>
                    {row.status}
                  </span>
                </td>
                <td>{row.startDate}</td>
                <td>{row.dueDate}</td>
                <td>
                  <div className="employee-cell">
                    <div className="employee-avatar-small">
                      {row.employeeName?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <span>{row.employeeName || 'Unassigned'}</span>
                  </div>
                </td>
                <td>
                  <span className="department-tag">{row.department || 'N/A'}</span>
                </td>
              </tr>
            ))}
            {!loading && !rows.length && (
              <tr>
                <td colSpan="7">
                  <div className="empty-state">
                    <div className="empty-content">
                      <div className="empty-icon">📊</div>
                      <p>No report data available</p>
                      <span>Try selecting a different report type</span>
                    </div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="reports-footer">
        <div className="footer-info">
          <span>Report generated in real-time</span>
          <span className="footer-divider">•</span>
          <span>Last updated: {new Date().toLocaleString()}</span>
        </div>
        <div className="footer-actions">
          <button className="refresh-btn" onClick={() => {
            setLoading(true);
            api.get("/reports", { params: { type } })
              .then(({ data }) => {
                setRows(data.report);
                const stats = {
                  total: data.report.length,
                  completed: data.report.filter(r => r.status === "Completed").length,
                  pending: data.report.filter(r => r.status === "Pending").length,
                  inProgress: data.report.filter(r => r.status === "In Progress").length
                };
                setSummary(stats);
              })
              .finally(() => setLoading(false));
          }}>
            <Download size={16} />
            Refresh
          </button>
        </div>
      </div>
    </section>
  );
}