
import { createSlice } from "@reduxjs/toolkit";

let initialUser = null;
try {
  const savedUser = localStorage.getItem("fixora_user");
  initialUser = savedUser ? JSON.parse(savedUser) : null;
} catch {
  initialUser = null;
}
const token = localStorage.getItem("fixora_token");

const initialState = {
  user: initialUser,
  role: initialUser?.role || null,
  isAuthenticated: Boolean(token && initialUser),
  notifications: [],
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login: (state, action) => {
      const { user, token } = action.payload;

      state.user = user;
      state.role = user.role;
      state.isAuthenticated = true;

      if (token) localStorage.setItem("fixora_token", token);
      localStorage.setItem("fixora_user", JSON.stringify(user));
    },

    logout: (state) => {
      state.user = null;
      state.role = null;
      state.isAuthenticated = false;

      localStorage.removeItem("fixora_token");
      localStorage.removeItem("fixora_user");
    },

    updateProfile: (state, action) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        localStorage.setItem("fixora_user", JSON.stringify(state.user));
      }
    },

    addNotification: (state, action) => {
      state.notifications.push({
        id: Date.now().toString(),
        message: action.payload.message || action.payload,
        type: action.payload.type || "success",
        time: new Date().toLocaleTimeString(),
      });
    },

    removeNotification: (state, action) => {
      state.notifications = state.notifications.filter(
        (notification) => notification.id !== action.payload
      );
    },
  },
});

export const {
  login,
  logout,
  updateProfile,
  addNotification,
  removeNotification,
} = authSlice.actions;

export default authSlice.reducer;
