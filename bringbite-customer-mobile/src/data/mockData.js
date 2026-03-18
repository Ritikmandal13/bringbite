export const categories = [
  {
      id: 1,
      name: 'North Indian',
      image: 'https://images.unsplash.com/photo-1589302168068-9646ce49d3ae?w=200&h=200&fit=crop',
      count: 45,
      bgColor: '#FFF9E5'
  },
  {
      id: 2,
      name: 'South Indian',
      image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=200&h=200&fit=crop',
      count: 32,
      bgColor: '#E6F3FF'
  },
  {
      id: 3,
      name: 'Biryani',
      image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=200&h=200&fit=crop',
      count: 18,
      bgColor: '#FFF0ED'
  },
  {
      id: 4,
      name: 'Street Food',
      image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=200&h=200&fit=crop',
      count: 54,
      bgColor: '#F2F2F2'
  },
];

export const restaurants = [
  {
      id: 1,
      name: "Haldiram's",
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Haldiram_logo.svg/1200px-Haldiram_logo.svg.png',
      bgColor: '#FFFFFF',
      rating: 4.5,
      reviews: '12k+',
      deliveryTime: '30-35',
      price: '₹200 FOR ONE',
      cuisines: ['North Indian', 'Sweets'],
      bannerImage: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&q=80'
  },
  {
      id: 2,
      name: 'Bikanervala',
      logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/8/8e/Bikanervala_Logo.png/250px-Bikanervala_Logo.png',
      bgColor: '#FFFFFF',
      rating: 4.2,
      reviews: '8k+',
      deliveryTime: '25-30',
      price: '₹150 FOR ONE',
      cuisines: ['North Indian', 'Snacks'],
      bannerImage: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&q=80'
  },
  {
      id: 3,
      name: 'Wow! Momo',
      logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/b/b5/Wow_Momo_Logo.png/250px-Wow_Momo_Logo.png',
      bgColor: '#FFD700',
      rating: 4.0,
      reviews: '5k+',
      deliveryTime: '20-25',
      price: '₹100 FOR ONE',
      cuisines: ['Chinese', 'Tibetan'],
      bannerImage: 'https://images.unsplash.com/photo-1534422298391-e4f8c170db06?w=800&q=80'
  },
  {
      id: 4,
      name: 'Biryani By Kilo',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/c/c5/Biryani_By_Kilo_Logo.png',
      bgColor: '#8F1E21',
      rating: 4.6,
      reviews: '15k+',
      deliveryTime: '45-50',
      price: '₹300 FOR ONE',
      cuisines: ['Biryani', 'North Indian'],
      bannerImage: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&q=80'
  }
];

export const menuItems = {
  1: {
      "Bestsellers": [
          { id: 101, name: "Special Thali", price: 299, description: "Paneer, Dal, Mix Veg, Raita, 2 Roti, Rice, Sweet", image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=400&fit=crop", isVeg: true },
          { id: 103, name: "Chole Bhature", price: 180, description: "Spicy chickpea curry served with two fluffy bhaturas", image: "https://images.unsplash.com/photo-1626132647523-66f5bf3a1050?w=400&h=400&q=80", isVeg: true },
      ],
      "Main Course": [
          { id: 102, name: "Paneer Tikka Masala", price: 249, description: "Grilled cottage cheese in rich tomato gravy", image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=400&fit=crop", isVeg: true },
          { id: 106, name: "Dal Makhani", price: 210, description: "Creamy black lentils slow-cooked overnight", image: "https://images.unsplash.com/photo-1544281679-53e0f878997a?w=400&h=400&fit=crop", isVeg: true },
      ]
  }
};
