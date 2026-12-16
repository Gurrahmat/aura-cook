import { createSlice } from '@reduxjs/toolkit';
import { DEFAULT_PANTRY } from '../data/defaultPantry.js';


const loadInitialPantry = () => {
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('auracook_pantry_react');
      if (saved) {
        return JSON.parse(saved);
      }
    }
  } catch (error) {
    console.error('Error loading pantry from localStorage:', error);
  }
  return DEFAULT_PANTRY;
};


const initialState = {
  items: loadInitialPantry(),
};

export const pantrySlice = createSlice({
  name: 'pantry',
  initialState,
  reducers: {
    addPantryItem: (state, action) => {
      const item = action.payload;
      const qty = Math.max(0, parseFloat(item.quantity) || 0);
      const status = qty === 0 ? 'Out of Stock' : (item.status || 'In Stock');
      const newItem = {
        ...item,
        id: item.id || `p_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        quantity: qty,
        status,
      };
      state.items.push(newItem);
    },

    updatePantryItem: (state, action) => {
      const { id, updatedFields } = action.payload;
      const itemIndex = state.items.findIndex(item => item.id === id);
      if (itemIndex !== -1) {
        const merged = { ...state.items[itemIndex], ...updatedFields };
        const qty = Math.max(0, parseFloat(merged.quantity) || 0);
        const status = qty === 0 ? 'Out of Stock' : (merged.status || 'In Stock');
        state.items[itemIndex] = {
          ...merged,
          quantity: qty,
          status,
        };
      }
    },

    
    deletePantryItem: (state, action) => {
      const id = action.payload;
      state.items = state.items.filter(item => item.id !== id);
    },

    
    resetPantryToStaples: (state) => {
      state.items = DEFAULT_PANTRY;
    },

 
    clearPantry: (state) => {
      state.items = [];
    },
  },
});

export const {
  addPantryItem,
  updatePantryItem,
  deletePantryItem,
  resetPantryToStaples,
  clearPantry,
} = pantrySlice.actions;

export const selectPantryItems = (state) => state.pantry.items;
export const selectPantryCount = (state) => state.pantry.items.length;
export const selectInStockCount = (state) =>
  state.pantry.items.filter(item => item.status !== 'Out of Stock').length;

export default pantrySlice.reducer;
