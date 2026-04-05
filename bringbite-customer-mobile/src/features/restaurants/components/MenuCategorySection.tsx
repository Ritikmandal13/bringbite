import React from 'react';
import { View, Text } from 'react-native';
import { MenuProductCard } from './Cards';

interface MenuCategorySectionProps {
    category: string;
    items: any[];
    onLayout: (e: any) => void;
    getQuantity: (id: number) => number;
    onAdd: (item: any) => void;
    onIncrement: (id: number) => void;
    onDecrement: (id: number) => void;
}

export const MenuCategorySection: React.FC<MenuCategorySectionProps> = ({
    category,
    items,
    onLayout,
    getQuantity,
    onAdd,
    onIncrement,
    onDecrement
}) => {
    return (
        <View 
            onLayout={onLayout}
            style={{ backgroundColor: '#FFFFFF', paddingHorizontal: 16 }}
        >
            {/* Category Header */}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 28, marginBottom: 16 }}>
                <View style={{ width: 3, height: 20, backgroundColor: '#E8500A', borderRadius: 2 }} />
                <Text style={{ fontSize: 18, fontWeight: '800', color: '#1C1C2E', marginLeft: 10 }}>{category}</Text>
                <Text style={{ fontSize: 11, color: '#888888', marginLeft: 8, backgroundColor: '#F5F5F5', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 }}>{items.length} items</Text>
            </View>

            {/* Items in Category */}
            {items.map((item) => (
                <MenuProductCard
                    key={item.id}
                    name={item.name}
                    description={item.description}
                    price={item.price}
                    discountedPrice={item.discountedPrice}
                    image={item.image}
                    isVeg={item.isVeg}
                    isBestseller={item.isBestseller}
                    isCustomizable={item.isCustomizable}
                    quantity={getQuantity(item.id)}
                    onAdd={() => onAdd(item)}
                    onIncrement={() => onIncrement(item.id)}
                    onDecrement={() => onDecrement(item.id)}
                />
            ))}
        </View>
    );
};
