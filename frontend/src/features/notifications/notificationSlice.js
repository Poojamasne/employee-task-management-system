import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/client.js";

export const fetchNotifications = createAsyncThunk("notifications/fetch", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get("/notifications");
    return data.notifications;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Could not load notifications");
  }
});

export const markRead = createAsyncThunk("notifications/read", async (id) => {
  await api.patch(`/notifications/${id}/read`);
  return id;
});

const notificationSlice = createSlice({
  name: "notifications",
  initialState: { items: [] },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(markRead.fulfilled, (state, action) => {
        const item = state.items.find((notification) => notification.id === action.payload);
        if (item) item.isRead = 1;
      });
  }
});

export default notificationSlice.reducer;
