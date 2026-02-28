import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000/api';

// Types
export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MenuCustomization {
  id: string;
  name: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  categoryId: string;
  category?: Category;
  price: number;
  description: string;
  image: string;
  veg: boolean;
  popular: boolean;
  available: boolean;
  isTiffin: boolean;
  mealType?: 'LUNCH' | 'DINNER' | 'BOTH';
  planType?: 'DAILY' | 'WEEKLY' | 'MONTHLY';
  customizations?: MenuCustomization[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateMenuItemData {
  name: string;
  categoryId: string;
  price: number;
  description: string;
  image: string;
  veg: boolean;
  popular: boolean;
  available: boolean;
  isTiffin: boolean;
  mealType?: 'LUNCH' | 'DINNER' | 'BOTH';
  planType?: 'DAILY' | 'WEEKLY' | 'MONTHLY';
  customizations?: Array<{ name: string; price: number }>;
}

interface MenuState {
  items: MenuItem[];
  categories: Category[];
  loading: boolean;
  error: string | null;
}

const initialState: MenuState = {
  items: [],
  categories: [],
  loading: false,
  error: null,
};

// Helper to get auth token
const getAuthToken = () => localStorage.getItem('restaurant_token');

// Upload image
export const uploadImage = createAsyncThunk(
  'menu/uploadImage',
  async (file: File, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      const formData = new FormData();
      formData.append('image', file);

      const response = await axios.post(`${API_URL}/restaurant/menu/upload-image`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to upload image');
    }
  }
);

// Async Thunks
export const fetchMenuItems = createAsyncThunk(
  'menu/fetchItems',
  async (_, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      const response = await axios.get(`${API_URL}/restaurant/menu/items`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch menu items');
    }
  }
);

export const fetchCategories = createAsyncThunk(
  'menu/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      const response = await axios.get(`${API_URL}/restaurant/menu/categories`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch categories');
    }
  }
);

export const createMenuItem = createAsyncThunk(
  'menu/createItem',
  async (data: CreateMenuItemData, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      const response = await axios.post(`${API_URL}/restaurant/menu/items`, data, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create menu item');
    }
  }
);

export const updateMenuItem = createAsyncThunk(
  'menu/updateItem',
  async ({ id, data }: { id: string; data: CreateMenuItemData }, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      const response = await axios.put(`${API_URL}/restaurant/menu/items/${id}`, data, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update menu item');
    }
  }
);

export const deleteMenuItem = createAsyncThunk(
  'menu/deleteItem',
  async (id: string, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      await axios.delete(`${API_URL}/restaurant/menu/items/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete menu item');
    }
  }
);

export const toggleMenuItemAvailability = createAsyncThunk(
  'menu/toggleAvailability',
  async (id: string, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      const response = await axios.patch(`${API_URL}/restaurant/menu/items/${id}/toggle`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to toggle availability');
    }
  }
);

export const createCategory = createAsyncThunk(
  'menu/createCategory',
  async (data: { name: string; description?: string }, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      const response = await axios.post(`${API_URL}/restaurant/menu/categories`, data, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create category');
    }
  }
);

export const updateCategory = createAsyncThunk(
  'menu/updateCategory',
  async ({ id, data }: { id: string; data: { name: string; description?: string } }, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      const response = await axios.put(`${API_URL}/restaurant/menu/categories/${id}`, data, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update category');
    }
  }
);

export const deleteCategory = createAsyncThunk(
  'menu/deleteCategory',
  async (id: string, { rejectWithValue }) => {
    try {
      const token = getAuthToken();
      await axios.delete(`${API_URL}/restaurant/menu/categories/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete category');
    }
  }
);

// Slice
const menuSlice = createSlice({
  name: 'menu',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch Menu Items
    builder.addCase(fetchMenuItems.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchMenuItems.fulfilled, (state, action) => {
      state.loading = false;
      state.items = action.payload;
    });
    builder.addCase(fetchMenuItems.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Fetch Categories
    builder.addCase(fetchCategories.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchCategories.fulfilled, (state, action) => {
      state.loading = false;
      state.categories = action.payload;
    });
    builder.addCase(fetchCategories.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Create Menu Item
    builder.addCase(createMenuItem.fulfilled, (state, action) => {
      state.items.push(action.payload);
    });

    // Update Menu Item
    builder.addCase(updateMenuItem.fulfilled, (state, action) => {
      const index = state.items.findIndex(item => item.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
    });

    // Delete Menu Item
    builder.addCase(deleteMenuItem.fulfilled, (state, action) => {
      state.items = state.items.filter(item => item.id !== action.payload);
    });

    // Toggle Availability
    builder.addCase(toggleMenuItemAvailability.fulfilled, (state, action) => {
      const index = state.items.findIndex(item => item.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
    });

    // Create Category
    builder.addCase(createCategory.fulfilled, (state, action) => {
      state.categories.push(action.payload);
    });

    // Update Category
    builder.addCase(updateCategory.fulfilled, (state, action) => {
      const index = state.categories.findIndex(cat => cat.id === action.payload.id);
      if (index !== -1) {
        state.categories[index] = action.payload;
      }
    });

    // Delete Category
    builder.addCase(deleteCategory.fulfilled, (state, action) => {
      state.categories = state.categories.filter(cat => cat.id !== action.payload);
    });
  },
});

export const { clearError } = menuSlice.actions;
export default menuSlice.reducer;
