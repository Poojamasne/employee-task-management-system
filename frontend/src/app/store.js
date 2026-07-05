import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice.js";
import employeeReducer from "../features/employees/employeeSlice.js";
import taskReducer from "../features/tasks/taskSlice.js";
import notificationReducer from "../features/notifications/notificationSlice.js";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    employees: employeeReducer,
    tasks: taskReducer,
    notifications: notificationReducer
  }
});
