import { useEffect, useState } from "react";
import { Edit, Trash2, Plus, X, Search, Filter, Calendar, User, Paperclip, Clock } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { fetchEmployees } from "../features/employees/employeeSlice.js";
import { fetchTasks, removeTask, saveTask } from "../features/tasks/taskSlice.js";

const emptyTask = {
  title: "",
  description: "",
  priority: "Medium",
  status: "Pending",
  startDate: "",
  dueDate: "",
  assignedTo: "",
  attachment: null
};

export default function Tasks() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items, loading, error } = useSelector((state) => state.tasks);
  const employees = useSelector((state) => state.employees.items);
  const [form, setForm] = useState(emptyTask);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterPriority, setFilterPriority] = useState("All");

  useEffect(() => {
    dispatch(fetchTasks());
    if (user?.role === "Admin") dispatch(fetchEmployees());
  }, [dispatch, user?.role]);

  async function handleSubmit(event) {
    event.preventDefault();
    const payload = user?.role === "Employee" ? { ...form, assignedTo: user.id } : form;
    const result = await dispatch(saveTask(payload));
    if (result.meta.requestStatus === "fulfilled") {
      setForm(emptyTask);
      setIsModalOpen(false);
      setIsEditing(false);
      dispatch(fetchTasks());
    }
  }

  function editTask(task) {
    setForm({
      id: task.id,
      title: task.title,
      description: task.description || "",
      priority: task.priority,
      status: task.status,
      startDate: task.startDate,
      dueDate: task.dueDate,
      assignedTo: task.assignedTo,
      attachment: null
    });
    setIsEditing(true);
    setIsModalOpen(true);
  }

  const handleAdd = () => {
    setForm(emptyTask);
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setIsEditing(false);
    setForm(emptyTask);
  };

  const canEdit = (task) => task.status !== "Completed";

  // Filter tasks
  const filteredTasks = items.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          task.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "All" || task.status === filterStatus;
    const matchesPriority = filterPriority === "All" || task.priority === filterPriority;
    return matchesSearch && matchesStatus && matchesPriority;
  });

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

  return (
    <section className="tasks-container">
      <div className="tasks-header">
        <div className="tasks-header-left">
          <h2>Tasks</h2>
          <p>{user?.role === "Admin" ? "Manage all work items and assignments" : "Track your assigned work items"}</p>
        </div>
        <button className="add-task-btn" onClick={handleAdd}>
          <Plus size={18} />
          Create Task
        </button>
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="tasks-toolbar">
        <div className="search-wrapper">
          <Search size={18} className="search-icon" />
          <input 
            placeholder="Search tasks by title or description..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-wrapper">
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
          <select 
            value={filterPriority} 
            onChange={(e) => setFilterPriority(e.target.value)}
            className="filter-select"
          >
            <option value="All">All Priority</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>
      </div>

      <div className="tasks-grid">
        {filteredTasks.map((task) => (
          <article className="task-card-enhanced" key={task.id}>
            <div className="task-card-header">
              <div className="task-title-section">
                <h3>{task.title}</h3>
                <span className={`priority-badge ${getPriorityColor(task.priority)}`}>
                  {task.priority}
                </span>
              </div>
              <div className="task-card-actions">
                {canEdit(task) && (
                  <button className="action-btn edit-btn" title="Edit" onClick={() => editTask(task)}>
                    <Edit size={16} />
                  </button>
                )}
                {user?.role === "Admin" && (
                  <button className="action-btn delete-btn" title="Delete" onClick={() => dispatch(removeTask(task.id))}>
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
            
            <p className="task-description">{task.description || "No description provided"}</p>
            
            <div className="task-metadata">
              <div className="task-meta-item">
                <Clock size={14} />
                <span className={`status-badge ${getStatusColor(task.status)}`}>
                  {task.status}
                </span>
              </div>
              <div className="task-meta-item">
                <Calendar size={14} />
                <span>Due: {task.dueDate}</span>
              </div>
              <div className="task-meta-item">
                <User size={14} />
                <span>{task.assignedEmployee || "Unassigned"}</span>
              </div>
            </div>

            {task.attachmentPath && (
              <div className="task-attachment">
                <Paperclip size={14} />
                <a href={`http://localhost:5000${task.attachmentPath}`} target="_blank" rel="noreferrer">
                  View Attachment
                </a>
              </div>
            )}
          </article>
        ))}
        
        {!filteredTasks.length && (
          <div className="empty-state">
            <div className="empty-content">
              <div className="empty-icon">📋</div>
              <p>{loading ? "Loading tasks..." : "No tasks found"}</p>
              {!loading && (
                <span>
                  {searchTerm || filterStatus !== "All" || filterPriority !== "All" 
                    ? "Try adjusting your filters" 
                    : "Click 'Create Task' to get started"}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-container task-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-header-content">
                <h3>{isEditing ? "Edit Task" : "Create New Task"}</h3>
                <p>{isEditing ? "Update task details and progress" : "Assign and track work items"}</p>
              </div>
              <button className="modal-close-btn" onClick={handleCloseModal}>
                <X size={20} />
              </button>
            </div>
            
            <form className="modal-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="task-title">Task Title</label>
                <input 
                  id="task-title"
                  type="text" 
                  value={form.title} 
                  onChange={(e) => setForm({ ...form, title: e.target.value })} 
                  placeholder="Enter task title"
                  required 
                />
              </div>

              <div className="form-group">
                <label htmlFor="task-description">Description</label>
                <textarea 
                  id="task-description"
                  value={form.description} 
                  onChange={(e) => setForm({ ...form, description: e.target.value })} 
                  rows="3"
                  placeholder="Provide detailed description of the task"
                />
              </div>

              <div className="form-grid task-form-grid">
                <div className="form-group">
                  <label htmlFor="task-priority">Priority</label>
                  <select 
                    id="task-priority"
                    value={form.priority} 
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="task-status">Status</label>
                  <select 
                    id="task-status"
                    value={form.status} 
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="task-start-date">Start Date</label>
                  <input 
                    id="task-start-date"
                    type="date" 
                    value={form.startDate} 
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="task-due-date">Due Date</label>
                  <input 
                    id="task-due-date"
                    type="date" 
                    value={form.dueDate} 
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })} 
                    required 
                  />
                </div>
              </div>

              {user?.role === "Admin" ? (
                <div className="form-group">
                  <label htmlFor="task-assigned">Assigned Employee</label>
                  <select 
                    id="task-assigned"
                    value={form.assignedTo} 
                    onChange={(e) => setForm({ ...form, assignedTo: e.target.value })} 
                    required
                  >
                    <option value="">Select employee</option>
                    {employees.map((employee) => (
                      <option key={employee.id} value={employee.id}>
                        {employee.name}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <input type="hidden" value={user?.id} />
              )}

              <div className="form-group">
                <label htmlFor="task-attachment">Attachment</label>
                <div className="file-input-wrapper">
                  <input 
                    id="task-attachment"
                    type="file" 
                    accept=".pdf,.jpg,.jpeg,.png" 
                    onChange={(e) => setForm({ ...form, attachment: e.target.files[0] })}
                    className="file-input"
                  />
                  <div className="file-input-label">
                    <Paperclip size={16} />
                    <span>{form.attachment ? form.attachment.name : "Choose file or drag here"}</span>
                  </div>
                </div>
                <span className="file-hint">Accepted: PDF, JPG, PNG (max 10MB)</span>
              </div>
              
              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  {isEditing ? "Update Task" : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}