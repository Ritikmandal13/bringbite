export const categories = [
    {
        id: 1,
        name: 'North Indian',
        image: '/images/cat_north_indian_round.png',
        restaurants: 45,
        bgColor: '#FFF9E5'
    },
    {
        id: 2,
        name: 'South Indian',
        image: '/images/cat_south_indian_round.png',
        restaurants: 32,
        bgColor: '#E6F3FF'
    },
    {
        id: 3,
        name: 'Biryani & Pulao',
        image: '/images/cat_biryani_round.png',
        restaurants: 18,
        bgColor: '#FFF0ED'
    },
    {
        id: 4,
        name: 'Street Food & Rolls',
        image: '/images/cat_street_food_round.png',
        restaurants: 54,
        bgColor: '#F2F2F2'
    },
    {
        id: 5,
        name: 'Burgers & Sides',
        image: '/images/cat_burger_round.png',
        restaurants: 12,
        bgColor: '#FFFFE0'
    },
    {
        id: 6,
        name: 'Sweets & Desserts',
        image: '/images/cat_sweets_round.png',
        restaurants: 28,
        bgColor: '#FFE4E1'
    },
];

export const menuItems = {
    1: { // Haldiram's
        "Bestsellers": [
            { id: 101, name: "Special Thali", price: 299, originalPrice: 349, description: "Paneer, Dal, Mix Veg, Raita, 2 Roti, Rice, Sweet", image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=400&fit=crop", isVeg: true, isBestseller: true, customizable: true },
            { id: 103, name: "Chole Bhature", price: 180, description: "Spicy chickpea curry served with two fluffy bhaturas", image: "https://images.unsplash.com/photo-1626132647523-66f5bf3a1050?w=400&h=400&q=80", isVeg: true, isBestseller: true },
        ],
        "Main Course": [
            { id: 102, name: "Paneer Tikka Masala", price: 249, description: "Grilled cottage cheese in rich tomato gravy", image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=400&fit=crop", isVeg: true },
            { id: 106, name: "Dal Makhani", price: 210, description: "Creamy black lentils slow-cooked overnight", image: "https://images.unsplash.com/photo-1544281679-53e0f878997a?w=400&h=400&fit=crop", isVeg: true },
        ],
        "Sweets": [
            { id: 105, name: "Gulab Jamun (2 pcs)", price: 60, description: "Warm milk dumplings in sugar syrup", image: "https://images.unsplash.com/photo-1589119908995-c6837fa14848?w=400&h=400&fit=crop", isVeg: true },
            { id: 107, name: "Rasgulla (2 pcs)", price: 50, description: "Spongy cottage cheese balls in syrup", image: "https://images.unsplash.com/photo-1590089215331-ae151fbf0127?w=400&h=400&fit=crop", isVeg: true },
        ],
        "Beverages": [
            { id: 104, name: "Mango Lassi", price: 80, description: "Sweet yogurt drink with mango pulp", image: "https://images.unsplash.com/photo-1590301157890-4810ed352733?w=400&h=400&fit=crop", isVeg: true }
        ]
    },
    2: { // Bikanervala
        "Bestsellers": [
            { id: 201, name: "Special Raj Kachori", price: 150, description: "Large crispy kachori filled with sprouts, curd and chutneys", image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=400&fit=crop", isVeg: true, isBestseller: true },
            { id: 202, name: "Paneer Tikka", price: 240, description: "Succulent paneer pieces marinated in spices and grilled", image: "https://images.unsplash.com/photo-1567184109171-969977ec1594?w=400&h=400&fit=crop", isVeg: true },
        ],
        "Snacks": [
            { id: 203, name: "Pani Puri (6 pcs)", price: 60, description: "Crispy spheres with spiced water and potato filling", image: "https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?w=400&h=400&fit=crop", isVeg: true },
            { id: 204, name: "Samosa (2 pcs)", price: 40, description: "Traditional fried pastry with potato filling", image: "/images/cat_street_food_round.png", isVeg: true },
        ],
        "Sweets": [
            { id: 205, name: "Rasmalai (2 pcs)", price: 90, description: "Soft cottage cheese patties in saffron milk", image: "/images/cat_sweets_round.png", isVeg: true, isBestseller: true },
        ]
    },
    3: { // Wow! Momo
        "Momos": [
            { id: 301, name: "Steamed Chicken Momos (6 pcs)", price: 180, description: "Traditional steamed momos with chicken filling", image: "https://images.unsplash.com/photo-1534422298391-e4f8c170db06?w=400&h=400&fit=crop", isVeg: false, isBestseller: true },
            { id: 302, name: "Pan Fried Veg Momos (6 pcs)", price: 160, description: "Momos tossed in spicy schezwan sauce", image: "https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?w=400&h=400&fit=crop", isVeg: true },
            { id: 303, name: "Chicken Moburg", price: 120, description: "A unique momo burger fusion", image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=400&fit=crop", isVeg: false },
        ],
        "Combos": [
            { id: 304, name: "Momo & Coke Combo", price: 220, description: "6 Momos with a 250ml Coke", image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400&h=400&fit=crop", isVeg: false, isBestseller: true },
        ]
    },
    4: { // Biryani By Kilo
        "Biryanis": [
            { id: 401, name: "Chicken Dum Biryani", price: 449, description: "Authentic Hyderabadi dum biryani with tender chicken pieces", image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=400&fit=crop", isVeg: false, isBestseller: true },
            { id: 402, name: "Veg Hyderabadi Biryani", price: 349, description: "Fragrant rice cooked with fresh vegetables and spices", image: "https://images.unsplash.com/photo-1541529086526-db283c563270?w=400&h=400&fit=crop", isVeg: true },
            { id: 403, name: "Mutton Lucknowi Biryani", price: 549, description: "Mildly spiced biryani with tender mutton pieces", image: "/images/cat_biryani_round.png", isVeg: false },
        ],
        "Sides": [
            { id: 404, name: "Chicken Ghee Roast", price: 299, description: "Fiery chicken cooked in pure ghee", image: "https://images.unsplash.com/photo-1603894584202-7c98b61c692c?w=400&h=400&fit=crop", isVeg: false },
        ]
    },
    5: { // Paradise Biryani
        "Biryanis": [
            { id: 501, name: "Nizami Chicken Biryani", price: 399, description: "Paradise's legendary Hyderabadi chicken biryani", image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=400&fit=crop", isVeg: false, isBestseller: true },
            { id: 502, name: "Egg Biryani", price: 299, description: "Aromatic rice with boiled eggs and spices", image: "/images/cat_biryani_round.png", isVeg: false },
        ],
        "Kebabs": [
            { id: 503, name: "Chicken Reshmi Kebab", price: 320, description: "Creamy grilled chicken kebabs", image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&h=400&fit=crop", isVeg: false, isBestseller: true },
        ]
    },
    6: { // Sagar Ratna
        "Dosas": [
            { id: 601, name: "Special Masala Dosa", price: 160, description: "Crispy crepe with spiced potato filling", image: "/images/cat_south_indian_round.png", isVeg: true, isBestseller: true },
            { id: 602, name: "Paneer Masala Dosa", price: 210, description: "Dosa filled with spiced paneer mix", image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&h=400&fit=crop", isVeg: true },
        ],
        "South Indian": [
            { id: 603, name: "Rava Idli (2 pcs)", price: 110, description: "Steamed semolina cakes served with sambar", image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&h=400&fit=crop", isVeg: true },
            { id: 604, name: "Filter Coffee", price: 60, description: "Traditional South Indian frothy coffee", image: "https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?w=400&h=400&fit=crop", isVeg: true, isBestseller: true },
        ]
    },
};

export const restaurants = [
    {
        id: 1,
        name: "Haldiram's",
        logo: '/images/logos/haldirams.png',
        bgColor: '#03081F',
        rating: 4.5,
        reviews: '12k+',
        deliveryTime: '30-35',
        time: '30-35',
        minOrder: '₹200',
        price: '₹200 FOR ONE',
        cuisines: ['North Indian', 'Sweets'],
        priceLabel: '₹200 for one',
        featuredMeal: '/images/haldiram thali.jpg',
        bannerImage: '/images/thali.png'
    },
    {
        id: 2,
        name: 'Bikanervala',
        logo: '/images/logos/bikanerwala.png',
        bgColor: '#FFFFFF',
        rating: 4.2,
        reviews: '8k+',
        deliveryTime: '25-30',
        time: '25-30',
        minOrder: '₹150',
        price: '₹150 FOR ONE',
        cuisines: ['North Indian', 'Snacks'],
        priceLabel: '₹150 for one',
        featuredMeal: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&q=80',
        bannerImage: '/images/royal_sweets_deal.png'
    },
    {
        id: 3,
        name: 'Wow! Momo',
        logo: '/images/logos/Wow! Momo Logo.png',
        bgColor: '#FFD700',
        rating: 4.0,
        reviews: '5k+',
        deliveryTime: '20-25',
        time: '20-25',
        minOrder: '₹100',
        price: '₹100 FOR ONE',
        cuisines: ['Chinese', 'Tibetan'],
        priceLabel: '₹100 for one',
        featuredMeal: 'https://images.unsplash.com/photo-1534422298391-e4f8c170db06?w=800&q=80',
        bannerImage: 'https://images.unsplash.com/photo-1534422298391-e4f8c170db06?w=1200&q=80'
    },
    {
        id: 4,
        name: 'Biryani By Kilo',
        logo: '/images/logos/biryanibykilo.png',
        bgColor: '#8F1E21',
        rating: 4.6,
        reviews: '15k+',
        deliveryTime: '45-50',
        time: '45-50',
        minOrder: '₹300',
        price: '₹300 FOR ONE',
        cuisines: ['Biryani', 'North Indian'],
        priceLabel: '₹300 for one',
        featuredMeal: '/images/cat_biryani_round.png',
        bannerImage: '/images/biryani_by_kilo_deal.png'
    },
    {
        id: 5,
        name: 'Paradise Biryani',
        logo: '/images/logos/paradise biryani.png',
        bgColor: '#004A99',
        rating: 4.4,
        reviews: '10k+',
        deliveryTime: '35-40',
        time: '35-40',
        minOrder: '₹250',
        price: '₹250 FOR ONE',
        cuisines: ['Biryani', 'Hyderabadi'],
        priceLabel: '₹250 for one',
        featuredMeal: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800&q=80',
        bannerImage: '/images/saravana_bhavan_deal.png'
    },
    {
        id: 6,
        name: 'Sagar Ratna',
        logo: '/images/logos/sagar ratna.png',
        bgColor: '#FFFFFF',
        rating: 4.3,
        reviews: '7k+',
        deliveryTime: '25-30',
        time: '25-30',
        minOrder: '₹200',
        price: '₹200 FOR ONE',
        cuisines: ['South Indian', 'Pure Veg'],
        priceLabel: '₹200 for one',
        featuredMeal: '/images/cat_south_indian_round.png',
        bannerImage: '/images/south_indian_delights_deal.png'
    },
];

export const getMenuByRestaurantId = (id: string | number) => {
    return (menuItems as any)[id] || {
        "Popular Items": [
            { id: 999, name: "Signature Dish", price: 349, description: "Our chef's special creation with secret ingredients", image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=400&fit=crop", isVeg: true, isBestseller: true }
        ]
    };
};
