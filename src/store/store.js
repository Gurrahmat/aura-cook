import { configureStore } from '@reduxjs/toolkit';
import pantryReducer from './pantrySlice.js';


export const store = configureStore({
  reducer: {
    pantry: pantryReducer,
  },
});

store.subscribe(() => {
  try {
    if (typeof localStorage !== 'undefined') {
      const state = store.getState();
      localStorage.setItem('auracook_pantry_react', JSON.stringify(state.pantry.items));
    }
  } catch (error) {
    console.error('Failed to save pantry state to localStorage:', error);
  }
});

export default store;
