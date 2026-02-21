import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image?: string;
  isAvailable: boolean;
  isVeg: boolean;
  preparationTime: number;
}

interface MenuState {
  items: MenuItem[];
  categories: string[];
  selectedCategory: string | null;
}

const mockMenuItems: MenuItem[] = [
  {
    id: '1',
    name: 'Paneer Butter Masala',
    description: 'Cottage cheese in rich tomato gravy',
    price: 280,
    category: 'Main Course',
    isAvailable: true,
    isVeg: true,
    preparationTime: 20,
  },
  {
    id: '2',
    name: 'Chicken Biryani',
    description: 'Aromatic basmati rice with tender chicken',
    price: 320,
    category: 'Main Course',
    isAvailable: true,
    isVeg: false,
    preparationTime: 30,
  },
  {
    id: '3',
    name: 'Garlic Naan',
    description: 'Soft bread with garlic butter',
    price: 40,
    category: 'Breads',
    isAvailable: true,
    isVeg: true,
    preparationTime: 10,
  },
  {
    id: '4',
    name: 'Gulab Jamun',
    description: 'Sweet milk dumplings in sugar syrup',
    price: 80,
    category: 'Desserts',
    isAvailable: true,
    isVeg: true,
    preparationTime: 5,
  },
];

const initialState: MenuState = {
  items: mockMenuItems,
  categories: ['Main Course', 'Breads', 'Desserts', 'Beverages'],
  selectedCategory: null,
};

const menuSlice = createSlice({
  name: 'menu',
  initialState,
  reducers: {
    addMenuItem: (state, action: PayloadAction<MenuItem>) => {
      state.items.push(action.payload);
    },
    updateMenuItem: (state, action: PayloadAction<MenuItem>) => {
      const index = state.items.findIndex(item => item.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
    },
    deleteMenuItem: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => item.id !== action.payload);
    },
    toggleItemAvailability: (state, action: PayloadAction<string>) => {
      const item = state.items.find(item => item.id === action.payload);
      if (item) {
        item.isAvailable = !item.isAvailable;
      }
    },
    setSelectedCategory: (state, action: PayloadAction<string | null>) => {
      state.selectedCategory = action.payload;
    },
    addCategory: (state, action: PayloadAction<string>) => {
      if (!state.categories.includes(action.payload)) {
        state.categories.push(action.payload);
      }
    },
  },
});

export const { 
  addMenuItem, 
  updateMenuItem, 
  deleteMenuItem, 
  toggleItemAvailability, 
  setSelectedCategory,
  addCategory 
} = menuSlice.actions;
export default menuSlice.reducer;
