import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/client.js";

function toFormData(task) {
  const formData = new FormData();
  Object.entries(task).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      formData.append(key, value);
    }
  });
  return formData;
}

export const fetchTasks = createAsyncThunk("tasks/fetch", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get("/tasks");
    return data.tasks;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Could not load tasks");
  }
});

export const saveTask = createAsyncThunk("tasks/save", async (task, { rejectWithValue }) => {
  try {
    const body = toFormData(task);
    const config = { headers: { "Content-Type": "multipart/form-data" } };
    const { data } = task.id
      ? await api.put(`/tasks/${task.id}`, body, config)
      : await api.post("/tasks", body, config);
    return data.task;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Could not save task");
  }
});

export const removeTask = createAsyncThunk("tasks/delete", async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/tasks/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Could not delete task");
  }
});

const taskSlice = createSlice({
  name: "tasks",
  initialState: { items: [], loading: false, error: "" },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(saveTask.fulfilled, (state, action) => {
        const index = state.items.findIndex((task) => task.id === action.payload.id);
        if (index >= 0) state.items[index] = action.payload;
        else state.items.unshift(action.payload);
      })
      .addCase(saveTask.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(removeTask.fulfilled, (state, action) => {
        state.items = state.items.filter((task) => task.id !== action.payload);
      });
  }
});

export default taskSlice.reducer;
