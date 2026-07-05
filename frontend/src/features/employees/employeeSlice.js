import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/client.js";

export const fetchEmployees = createAsyncThunk("employees/fetch", async (params = {}, { rejectWithValue }) => {
  try {
    const { data } = await api.get("/employees", { params });
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Could not load employees");
  }
});

export const saveEmployee = createAsyncThunk("employees/save", async (employee, { rejectWithValue }) => {
  try {
    if (employee.id) {
      const { data } = await api.put(`/employees/${employee.id}`, employee);
      return data.employee;
    }
    const { data } = await api.post("/employees", employee);
    return data.employee;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Could not save employee");
  }
});

export const removeEmployee = createAsyncThunk("employees/delete", async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/employees/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Could not delete employee");
  }
});

const employeeSlice = createSlice({
  name: "employees",
  initialState: { items: [], total: 0, loading: false, error: "" },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployees.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.employees;
        state.total = action.payload.total;
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(saveEmployee.fulfilled, (state, action) => {
        const index = state.items.findIndex((item) => item.id === action.payload.id);
        if (index >= 0) state.items[index] = action.payload;
        else state.items.unshift(action.payload);
      })
      .addCase(removeEmployee.fulfilled, (state, action) => {
        state.items = state.items.filter((employee) => employee.id !== action.payload);
      });
  }
});

export default employeeSlice.reducer;
