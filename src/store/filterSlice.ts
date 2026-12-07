import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Filter } from '../types/todo';

const initialState: { value: Filter } = { value: 'all' };
const filterSlice = createSlice({
  name: 'filter',
  initialState,
  reducers: {
  setFilter(state, action: PayloadAction<Filter>) {
  state.value = action.payload;
},
  },
});
export const { setFilter } = filterSlice.actions;
export default filterSlice.reducer;
