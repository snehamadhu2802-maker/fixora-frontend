import { createSlice } from '@reduxjs/toolkit';
import { INITIAL_SERVICES } from '../../data/dummyData.js';

const initialState = {
  services: INITIAL_SERVICES,
  selectedCategory: 'All',
  searchQuery: '',
  priceFilter: 'all',
  sortBy: 'popular'
};

const serviceSlice = createSlice({
  name: 'services',
  initialState,
  reducers: {
    setSelectedCategory: (state, action) => {
      state.selectedCategory = action.payload;
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setPriceFilter: (state, action) => {
      state.priceFilter = action.payload;
    },
    setSortBy: (state, action) => {
      state.sortBy = action.payload;
    },
    addService: (state, action) => {
      const newService = {
        id: `srv-${Date.now()}`,
        rating: 5.0,
        reviewCount: 0,
        popular: false,
        includes: ['Inspection & testing', 'Standard tools included', '30-day warranty'],
        image: 'https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=600&q=80',
        ...action.payload
      };
      state.services.unshift(newService);
    },
    updateService: (state, action) => {
      const index = state.services.findIndex(s => s.id === action.payload.id);
      if (index !== -1) {
        state.services[index] = { ...state.services[index], ...action.payload };
      }
    },
    deleteService: (state, action) => {
      state.services = state.services.filter(s => s.id !== action.payload);
    }
  }
});

export const {
  setSelectedCategory,
  setSearchQuery,
  setPriceFilter,
  setSortBy,
  addService,
  updateService,
  deleteService
} = serviceSlice.actions;

export default serviceSlice.reducer;
