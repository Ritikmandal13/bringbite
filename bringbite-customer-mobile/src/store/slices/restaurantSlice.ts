import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { restaurantService } from '~/src/services/restaurantService';

export const fetchRestaurants = createAsyncThunk(
    'restaurant/fetchRestaurants',
    async (_, { rejectWithValue }) => {
        try {
            console.log('Fetching restaurants...');
            const response: any = await restaurantService.getAllRestaurants();
            if (response.success) {
                // Map the backend data to match the frontend RestaurantCard component props
                const mappedData = response.data.map((rest: any, index: number) => {
                    // Extract unique cuisines from menu items
                    const cuisines = Array.from(
                        new Set(
                            (rest.menu_items || [])
                                .map((item: any) => item.categories?.name)
                                .filter(Boolean)
                        )
                    );

                    // If a restaurant has no cuisines from menu items, give it a default
                    if (cuisines.length === 0) {
                        cuisines.push('Multi-Cuisine');
                    }

                    // Find the first menu item with an image to use as a fallback cover image
                    const itemWithImage = (rest.menu_items || []).find((item: any) => item.image);

                    // Create varied mock data based on index so filters work visually
                    const ratings = [4.5, 3.8, 4.2, 4.8, 3.5, 4.1];
                    const prices = [150, 250, 99, 300, 199, 120];
                    const deliveryTimes = ['30-40 min', '15-20 min', '45-50 min', '20-25 min'];

                    return {
                        id: rest.id,
                        name: rest.businessName, // Map businessName to name
                        image: itemWithImage ? itemWithImage.image : 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&q=80', // Fallback image
                        rating: ratings[index % ratings.length], // Varied rating
                        deliveryTime: deliveryTimes[index % deliveryTimes.length], // Varied time
                        cuisines: cuisines,
                        distance: `${(1 + (index % 5) * 0.5).toFixed(1)} km`, // Varied distance
                        freeDelivery: index % 2 === 0, // Varied free delivery
                        price: `₹${prices[index % prices.length]} FOR ONE`, // Varied price
                        isPureVeg: index % 3 === 0, // Varied veg
                    };
                });
                return mappedData;
            }
            return rejectWithValue(response.message || 'Failed to fetch restaurants');
        } catch (error: any) {
            console.error('Error fetching restaurants:', error);
            return rejectWithValue(error.message || 'An error occurred');
        }
    }
);

export const fetchRestaurantDetails = createAsyncThunk(
    'restaurant/fetchRestaurantDetails',
    async (id: string, { rejectWithValue }) => {
        try {
            console.log(`Fetching details for restaurant ${id}...`);
            const response: any = await restaurantService.getRestaurantById(id);
            if (response.success) {
                const rest = response.data;
                
                // Map details
                const cuisines = Array.from(
                    new Set(
                        (rest.menu_items || [])
                            .map((item: any) => item.categories?.name)
                            .filter(Boolean)
                    )
                );
                if (cuisines.length === 0) cuisines.push('Multi-Cuisine');
                const itemWithImage = (rest.menu_items || []).find((item: any) => item.image);

                const details = {
                    id: rest.id,
                    name: rest.businessName,
                    image: itemWithImage ? itemWithImage.image : 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&q=80',
                    rating: 4.5, // Mock
                    deliveryTime: '30-40 min', // Mock
                    cuisines: cuisines,
                    distance: '2.5 km', // Mock
                    address: `${rest.shopNo ? rest.shopNo + ', ' : ''}${rest.address}, ${rest.city}`,
                    freeDelivery: true,
                    phone: rest.phone
                };

                // Group menu items by category
                const menu: Record<string, any[]> = {};
                (rest.menu_items || []).forEach((item: any) => {
                    const catName = item.categories?.name || 'Other';
                    if (!menu[catName]) menu[catName] = [];
                    menu[catName].push({
                        id: item.id,
                        name: item.name,
                        price: item.price,
                        description: item.description,
                        image: item.image,
                        isVeg: item.veg,
                        isCustomizable: item.menu_customizations?.length > 0,
                        customizations: item.menu_customizations
                    });
                });

                return { details, menu };
            }
            return rejectWithValue(response.message || 'Failed to fetch details');
        } catch (error: any) {
            console.error('Error fetching details:', error);
            return rejectWithValue(error.message || 'An error occurred');
        }
    }
);

interface RestaurantState {
    restaurants: any[];
    loading: boolean;
    error: string | null;
    selectedRestaurant: any | null;
    selectedMenu: Record<string, any[]>;
    detailsLoading: boolean;
    detailsError: string | null;
}

const initialState: RestaurantState = {
    restaurants: [],
    loading: false,
    error: null,
    selectedRestaurant: null,
    selectedMenu: {},
    detailsLoading: false,
    detailsError: null,
};

const restaurantSlice = createSlice({
    name: 'restaurant',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchRestaurants.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchRestaurants.fulfilled, (state, action) => {
                state.loading = false;
                state.restaurants = action.payload;
            })
            .addCase(fetchRestaurants.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(fetchRestaurantDetails.pending, (state) => {
                state.detailsLoading = true;
                state.detailsError = null;
            })
            .addCase(fetchRestaurantDetails.fulfilled, (state, action) => {
                state.detailsLoading = false;
                state.selectedRestaurant = action.payload.details;
                state.selectedMenu = action.payload.menu;
            })
            .addCase(fetchRestaurantDetails.rejected, (state, action) => {
                state.detailsLoading = false;
                state.detailsError = action.payload as string;
            });
    },
});

export default restaurantSlice.reducer;
