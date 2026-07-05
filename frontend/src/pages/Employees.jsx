import { useEffect, useState } from "react";
import { Edit, Trash2, Plus, X, Search, Filter, ArrowUpDown } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { fetchEmployees, removeEmployee, saveEmployee } from "../features/employees/employeeSlice.js";

const emptyEmployee = { name: "", email: "", department: "", designation: "", password: "" };

export default function Employees() {
  const dispatch = useDispatch();
  const { items, total, loading } = useSelector((state) => state.employees);
  const [form, setForm] = useState(emptyEmployee);
  const [query, setQuery] = useState({ search: "", sortBy: "created_at", order: "desc", page: 1 });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    dispatch(fetchEmployees(query));
  }, [dispatch, query]);

  async function handleSubmit(event) {
    event.preventDefault();
    await dispatch(saveEmployee(form));
    setForm(emptyEmployee);
    setIsModalOpen(false);
    setIsEditing(false);
    dispatch(fetchEmployees(query));
  }

  const handleEdit = (employee) => {
    setForm(employee);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setForm(emptyEmployee);
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setIsEditing(false);
    setForm(emptyEmployee);
  };

  return (
    <section className="employees-container">
      <div className="employees-header">
        <div className="employees-header-left">
          <h2>Employees</h2>
          <p>Manage your team members and their accounts</p>
        </div>
        <button className="add-employee-btn" onClick={handleAdd}>
          <Plus size={18} />
          Add Employee
        </button>
      </div>

      <div className="employees-toolbar">
        <div className="search-wrapper">
          <Search size={18} className="search-icon" />
          <input 
            placeholder="Search employees by name, email..." 
            value={query.search} 
            onChange={(e) => setQuery({ ...query, search: e.target.value, page: 1 })} 
          />
        </div>
        <div className="filter-wrapper">
          <select value={query.sortBy} onChange={(e) => setQuery({ ...query, sortBy: e.target.value })}>
            <option value="created_at">Sort by Date</option>
            <option value="full_name">Sort by Name</option>
            <option value="email">Sort by Email</option>
            <option value="department">Sort by Department</option>
          </select>
          <select value={query.order} onChange={(e) => setQuery({ ...query, order: e.target.value })}>
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Email</th>
              <th>Department</th>
              <th>Designation</th>
              <th className="actions-header">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((employee) => (
              <tr key={employee.id}>
                <td>
                  <div className="employee-cell">
                    <div className="employee-avatar">
                      {employee.name?.charAt(0).toUpperCase() || 'E'}
                    </div>
                    <span className="entity-name">{employee.name}</span>
                  </div>
                </td>
                <td>{employee.email}</td>
                <td>
                  <span className="department-badge">{employee.department}</span>
                </td>
                <td>{employee.designation}</td>
                <td className="row-actions">
                  <button className="action-btn edit-btn" title="Edit" onClick={() => handleEdit(employee)}>
                    <Edit size={16} />
                  </button>
                  <button className="action-btn delete-btn" title="Delete" onClick={() => dispatch(removeEmployee(employee.id))}>
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
            {!items.length && (
              <tr>
                <td colSpan="5">
                  <div className="empty-state">
                    {loading ? (
                      <div className="loading-spinner">Loading employees...</div>
                    ) : (
                      <div className="empty-content">
                        <div className="empty-icon">👥</div>
                        <p>No employees found</p>
                        <span>Click "Add Employee" to create your first team member</span>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <button 
          disabled={query.page === 1} 
          onClick={() => setQuery({ ...query, page: query.page - 1 })}
          className="pagination-btn"
        >
          Previous
        </button>
        <span className="pagination-info">
          Page {query.page} of {Math.max(Math.ceil(total / 10), 1)}
        </span>
        <button 
          disabled={query.page >= Math.ceil(total / 10)} 
          onClick={() => setQuery({ ...query, page: query.page + 1 })}
          className="pagination-btn"
        >
          Next
        </button>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-header-content">
                <h3>{isEditing ? "Edit Employee" : "Add New Employee"}</h3>
                <p>{isEditing ? "Update employee information" : "Create a new employee account"}</p>
              </div>
              <button className="modal-close-btn" onClick={handleCloseModal}>
                <X size={20} />
              </button>
            </div>
            
            <form className="modal-form" onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input 
                    id="name"
                    type="text" 
                    value={form.name} 
                    onChange={(e) => setForm({ ...form, name: e.target.value })} 
                    placeholder="Pooja Masne"
                    required 
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <input 
                    id="email"
                    type="email" 
                    value={form.email} 
                    onChange={(e) => setForm({ ...form, email: e.target.value })} 
                    placeholder="pooja@company.com"
                    required 
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="department">Department</label>
                  <input 
                    id="department"
                    type="text" 
                    value={form.department} 
                    onChange={(e) => setForm({ ...form, department: e.target.value })} 
                    placeholder="Engineering"
                    required 
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="designation">Designation</label>
                  <input 
                    id="designation"
                    type="text" 
                    value={form.designation} 
                    onChange={(e) => setForm({ ...form, designation: e.target.value })} 
                    placeholder="Senior Developer"
                    required 
                  />
                </div>
              </div>
              
              {!isEditing && (
                <div className="form-group password-group">
                  <label htmlFor="password">Initial Password</label>
                  <input 
                    id="password"
                    type="text" 
                    value={form.password} 
                    onChange={(e) => setForm({ ...form, password: e.target.value })} 
                    placeholder="Employee@123"
                  />
                  <span className="password-hint">Default: Employee@123</span>
                </div>
              )}
              
              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  {isEditing ? "Update Employee" : "Add Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}