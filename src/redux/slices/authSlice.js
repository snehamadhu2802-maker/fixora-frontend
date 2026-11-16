import { createSlice } from '@reduxjs/toolkit';

const DEFAULT_USERS = {
  customer: {
    id: 'cst-1',
    name: 'Antony George',
    email: 'antony@example.com',
    role: 'customer',
    phone: '+91 98765 11223',
    city: 'Kochi',
    address: 'Flat 402, Green Valley Apts, Kakkanad, Kochi',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80'
  },
  provider: {
    id: 'prv-1',
    name: 'Arun Kumar',
    email: 'arun.plumber@fixora.com',
    role: 'provider',
    profession: 'Plumbing Specialist',
    phone: '+91 98765 43210',
    city: 'Chennai',
    experience: '8 Years',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80'
  },
  admin: {
    id: 'adm-1',
    name: 'Admin Supervisor',
    email: 'admin@fixora.com',
    role: 'admin',
    phone: '+91 98000 11111',
    city: 'HQ Kochi',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80'
  }
};

const initialState = {
  user: DEFAULT_USERS.customer,
  role: 'customer', // 'customer' | 'provider' | 'admin'
  isAuthenticated: true,
  notifications: []
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login: (state, action) => {
      const { email, role = 'customer', name } = action.payload;
      state.isAuthenticated = true;
      state.role = role;
      state.user = {
        ...(DEFAULT_USERS[role] || DEFAULT_USERS.customer),
        email,
        name: name || (DEFAULT_USERS[role]?.name || 'Demo User')
      };
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.role = null;
    },
    switchRole: (state, action) => {
      const newRole = action.payload; // 'customer' | 'provider' | 'admin'
      state.role = newRole;
      state.isAuthenticated = true;
      state.user = DEFAULT_USERS[newRole] || DEFAULT_USERS.customer;
    },
    updateProfile: (state, action) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    addNotification: (state, action) => {
      const id = Date.now().toString();
      state.notifications.push({
        id,
        message: action.payload.message || action.payload,
        type: action.payload.type || 'success', // 'success' | 'error' | 'info' | 'warning'
        time: new Date().toLocaleTimeString()
      });
    },
    removeNotification: (state, action) => {
      state.notifications = state.notifications.filter(n => n.id !== action.payload);
    }
  }
});

export const {
  login,
  logout,
  switchRole,
  updateProfile,
  addNotification,
  removeNotification
} = authSlice.actions;

export default authSlice.reducer;
