import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface FavoritesState {
  restaurantIds: number[];
}

const initialState: FavoritesState = {
  restaurantIds: [],
};

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    toggleFavorite: (state, action: PayloadAction<number>) => {
      const index = state.restaurantIds.indexOf(action.payload);
      if (index !== -1) {
        state.restaurantIds.splice(index, 1);
      } else {
        state.restaurantIds.push(action.payload);
      }
    },
  },
});

export const { toggleFavorite } = favoritesSlice.actions;
export default favoritesSlice.reducer;
