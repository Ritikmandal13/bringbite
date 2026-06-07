export const categories = [
  {
      id: 1,
      name: 'North Indian',
      image: 'https://images.unsplash.com/photo-1517244683847-7456b63c5969?auto=format&fit=crop&w=300&q=80',
      count: 45,
      bgColor: '#FFF3EE'
  },
  {
      id: 2,
      name: 'South Indian',
      image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=300&q=80',
      count: 32,
      bgColor: '#E6F3FF'
  },
  {
      id: 3,
      name: 'Biryani',
      image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=300&q=80',
      count: 18,
      bgColor: '#FFF9E5'
  },
  {
      id: 4,
      name: 'Street Food',
      image: 'https://images.unsplash.com/photo-1626132647523-66f5bf3a1050?auto=format&fit=crop&w=300&q=80',
      count: 54,
      bgColor: '#FFECEC'
  },
];

export const restaurants = [
  {
      id: 1,
      name: "Haldiram's",
      logo: require('../../assets/images/halidram-logo.jpg'),
      bgColor: '#E41D23',
      rating: 4.5,
      reviews: '12k+',
      deliveryTime: '30-35',
      price: '₹200 FOR ONE',
      cuisines: ['North Indian', 'South Indian', 'Street Food', 'Sweets'],
      bannerImage: require('../../assets/images/halidram-logo.jpg'),
      isPureVeg: true,
      isVerified: true,
      offers: [
        { id: 'o1', text: '50% off up to ₹100', code: 'WELCOME50' },
      ],
      moreInfo: { openNow: true, closesAt: '11:00 PM', opensAt: '9:00 AM', address: 'Sector 18, Noida', phone: '+91 120 4567890', fssai: '13621011000742', costForTwo: 400 },
  },
  {
      id: 2,
      name: 'Bikanervala',
      logo: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=100&q=80',
      bgColor: '#FFFFFF',
      rating: 4.2,
      reviews: '8k+',
      deliveryTime: '25-30',
      price: '₹150 FOR ONE',
      cuisines: ['North Indian', 'Chinese', 'Snacks', 'Street Food'],
      bannerImage: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
      isPureVeg: true,
      isVerified: true,
      offers: [{ id: 'o1', text: '20% off up to ₹75', code: 'BKV20' }],
      moreInfo: { openNow: true, closesAt: '10:30 PM', opensAt: '8:00 AM', address: 'Logix City Centre, Noida', phone: '+91 120 2345678', fssai: '13621011000856', costForTwo: 350 },
  },
  {
      id: 3,
      name: 'Wow! Momo',
      logo: require('../../assets/images/wow-Momo.png'),
      bgColor: '#FFCD00',
      rating: 4.0,
      reviews: '5k+',
      deliveryTime: '20-25',
      price: '₹100 FOR ONE',
      cuisines: ['Chinese', 'Fast Food'],
      bannerImage: require('../../assets/images/wow-Momo.png'),
      isPureVeg: false,
      isVerified: false,
      offers: [{ id: 'o1', text: '30% off up to ₹120', code: 'WOW30' }],
      moreInfo: { openNow: true, closesAt: '11:00 PM', opensAt: '11:00 AM', address: 'Gardens Galleria, Noida', phone: '+91 98765 43210', fssai: '13621011001234', costForTwo: 250 },
  },
  {
      id: 4,
      name: 'Biryani By Kilo',
      logo: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=100&q=80',
      bgColor: '#8F1E21',
      rating: 4.6,
      reviews: '15k+',
      deliveryTime: '45-50',
      price: '₹300 FOR ONE',
      cuisines: ['Biryani', 'North Indian'],
      bannerImage: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
      isPureVeg: false,
      isVerified: true,
      offers: [{ id: 'o1', text: '₹50 off above ₹499', code: 'BBK50' }],
      moreInfo: { openNow: false, closesAt: '10:00 PM', opensAt: '11:00 AM', address: 'Sector 62, Noida', phone: '+91 98111 22334', fssai: '13621011000567', costForTwo: 600 },
  },
  {
      id: 5,
      name: 'Burger King',
      logo: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=100&q=80',
      bgColor: '#FAFAFA',
      rating: 4.1,
      reviews: '10k+',
      deliveryTime: '20-25',
      price: '₹180 FOR ONE',
      cuisines: ['Burgers', 'Fast Food'],
      bannerImage: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
      isPureVeg: false, isVerified: true,
      offers: [{ id: 'o1', text: 'Flat ₹80 off on Whoppers', code: 'WHOPPER' }],
      moreInfo: { openNow: true, closesAt: '12:00 AM', opensAt: '10:00 AM', address: 'DLF Mall, Noida', phone: '+91 120 9876543', fssai: '13621011001567', costForTwo: 400 },
  },
  {
      id: 6,
      name: 'Dominos Pizza',
      logo: require('../../assets/images/dominos.png'),
      bgColor: '#FFFFFF',
      rating: 4.3,
      reviews: '20k+',
      deliveryTime: '25-30',
      price: '₹250 FOR ONE',
      cuisines: ['Pizza', 'Italian'],
      bannerImage: require('../../assets/images/dominos.png'),
      isPureVeg: false, isVerified: true,
      offers: [{ id: 'o1', text: '40% off up to ₹100', code: 'DOM40' }],
      moreInfo: { openNow: true, closesAt: '11:30 PM', opensAt: '10:30 AM', address: 'Sector 50, Noida', phone: '+91 1800 123 1123', fssai: '13621011001890', costForTwo: 500 },
  },
  {
      id: 7,
      name: 'Subway',
      logo: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=100&q=80',
      bgColor: '#FFFFFF',
      rating: 4.0,
      reviews: '6k+',
      deliveryTime: '15-20',
      price: '₹200 FOR ONE',
      cuisines: ['Healthy', 'Fast Food'],
      bannerImage: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=800&q=80',
      isPureVeg: false, isVerified: true, offers: [],
      moreInfo: { openNow: true, closesAt: '10:00 PM', opensAt: '9:00 AM', address: 'Sector 18, Noida', phone: '+91 120 555 6677', fssai: '13621011002345', costForTwo: 400 },
  },
  {
      id: 8,
      name: 'Starbucks',
      logo: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=100&q=80',
      bgColor: '#FFFFFF',
      rating: 4.4,
      reviews: '9k+',
      deliveryTime: '15-20',
      price: '₹350 FOR ONE',
      cuisines: ['Cafe', 'Desserts', 'Beverages'],
      bannerImage: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80',
      isPureVeg: false, isVerified: true, offers: [],
      moreInfo: { openNow: true, closesAt: '11:00 PM', opensAt: '8:00 AM', address: 'DLF Mall, Noida', phone: '+91 120 333 4455', fssai: '13621011003456', costForTwo: 700 },
  },
  {
      id: 9,
      name: 'Paradise Biryani',
      logo: 'https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=100&q=80',
      bgColor: '#FFFFFF',
      rating: 4.7,
      reviews: '18k+',
      deliveryTime: '35-40',
      price: '₹280 FOR ONE',
      cuisines: ['Biryani', 'North Indian'],
      bannerImage: 'https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=800&q=80',
      isPureVeg: false, isVerified: true, offers: [],
      moreInfo: { openNow: true, closesAt: '10:30 PM', opensAt: '11:00 AM', address: 'Sector 62, Noida', phone: '+91 98765 11223', fssai: '13621011004567', costForTwo: 550 },
  },
  {
      id: 10,
      name: 'The Bowl Company',
      logo: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=100&q=80',
      bgColor: '#FFFFFF',
      rating: 4.3,
      reviews: '4k+',
      deliveryTime: '25-30',
      price: '₹220 FOR ONE',
      cuisines: ['Healthy', 'Salads'],
      bannerImage: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
      isPureVeg: true, isVerified: false, offers: [],
      moreInfo: { openNow: true, closesAt: '9:00 PM', opensAt: '9:00 AM', address: 'Sector 44, Noida', phone: '+91 98765 44556', fssai: '13621011005678', costForTwo: 450 },
  },
  {
      id: 11,
      name: "McDonald's",
      logo: 'https://images.unsplash.com/photo-1571066811444-16c57afe2f9b?auto=format&fit=crop&w=100&q=80',
      bgColor: '#FFFFFF',
      rating: 4.2,
      reviews: '25k+',
      deliveryTime: '15-20',
      price: '₹150 FOR ONE',
      cuisines: ['Burgers', 'Fast Food'],
      bannerImage: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80',
      isPureVeg: false, isVerified: true, offers: [],
      moreInfo: { openNow: true, closesAt: '12:00 AM', opensAt: '8:00 AM', address: 'Sector 18, Noida', phone: '+91 1800 244 0033', fssai: '13621011006789', costForTwo: 350 },
  },
  {
      id: 12,
      name: 'Pizza Hut',
      logo: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=100&q=80',
      bgColor: '#FFFFFF',
      rating: 4.1,
      reviews: '14k+',
      deliveryTime: '30-35',
      price: '₹300 FOR ONE',
      cuisines: ['Pizza', 'Italian'],
      bannerImage: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80',
      isPureVeg: false, isVerified: true, offers: [],
      moreInfo: { openNow: true, closesAt: '11:00 PM', opensAt: '11:00 AM', address: 'Sector 32, Noida', phone: '+91 120 4455667', fssai: '13621011007890', costForTwo: 600 },
  },
  {
      id: 13,
      name: 'Baskin Robbins',
      logo: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=100&q=80',
      bgColor: '#FFFFFF',
      rating: 4.5,
      reviews: '7k+',
      deliveryTime: '20-25',
      price: '₹200 FOR ONE',
      cuisines: ['Desserts', 'Cafe'],
      bannerImage: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&q=80',
      isPureVeg: true, isVerified: true, offers: [],
      moreInfo: { openNow: true, closesAt: '10:00 PM', opensAt: '11:00 AM', address: 'Sector 50, Noida', phone: '+91 120 2233445', fssai: '13621011008901', costForTwo: 400 },
  },
];

export const pastOrders = [
  { id: 'po1', itemName: 'Special Thali', restaurantName: "Haldiram's", restaurantId: 1, price: 299, image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=400&q=80' },
  { id: 'po2', itemName: 'Chicken Biryani', restaurantName: 'Biryani By Kilo', restaurantId: 4, price: 349, image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=400&q=80' },
];

export const menuItems = {
  1: {
      "Bestsellers": [
          { 
            id: 101, 
            name: "Special Thali", 
            price: 299, 
            image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=400&q=80", 
            isVeg: true, 
            isBestseller: true, 
            isCustomizable: true,
            description: "Paneer butter masala, dal makhani, mix veg, raita, rice, 2 roti, and dessert.",
            customizations: [
              {
                groupName: "Choice of Beverage",
                type: "radio",
                required: true,
                options: [
                  { name: "Sweet Lassi", price: 0 },
                  { name: "Masala Chaach", price: 0 },
                  { name: "Coke (250ml)", price: 40 },
                ]
              },
              {
                groupName: "Add Ons",
                type: "checkbox",
                required: false,
                options: [
                  { name: "Extra Butter Roti", price: 20 },
                  { name: "Extra Paneer Sabzi", price: 80 },
                  { name: "Extra Dessert", price: 50 },
                ]
              }
            ]
          },
          { id: 103, name: "Chole Bhature", price: 180, image: "https://images.unsplash.com/photo-1626132647523-66f5bf3a1050?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true, description: "Classic Haldiram's style chole served with two fluffy bhature." },
          { 
            id: 104, 
            name: "Masala Dosa", 
            price: 140, 
            image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=400&q=80", 
            isVeg: true, 
            isBestseller: true, 
            isCustomizable: true,
            description: "Crispy dosa with potato masala filling, served with sambar and chutney.",
            customizations: [
              {
                groupName: "Choice of Chutney",
                type: "checkbox",
                required: false,
                options: [
                  { name: "Extra Coconut Chutney", price: 0 },
                  { name: "Tomato Chutney", price: 0 },
                  { name: "Spicy Garlic Chutney", price: 10 },
                ]
              }
            ]
          },
          { id: 105, name: "Raj Kachori", price: 120, image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true, description: "The king of chaats - crispy kachori filled with sprouts, chutneys, and yogurt." },
          { id: 106, name: "Paneer Tikka", price: 220, image: "https://images.unsplash.com/photo-1567188040759-fbca1883ed6d?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true, description: "Cottage cheese marinated in spices and grilled to perfection." },
      ],
      "Starters": [
          { id: 107, name: "Samosa (2 pcs)", price: 40, image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400&q=80", isVeg: true },
          { id: 108, name: "Paneer Pakora", price: 130, image: "https://images.unsplash.com/photo-1567188040759-fbca1883ed6d?auto=format&fit=crop&w=400&q=80", isVeg: true },
          { id: 109, name: "Hara Bhara Kabab", price: 160, image: "https://images.unsplash.com/photo-1567188040759-fbca1883ed6d?auto=format&fit=crop&w=400&q=80", isVeg: true },
          { id: 110, name: "Dahi Vada", price: 110, image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400&q=80", isVeg: true },
      ],
      "Main Course": [
          { id: 111, name: "Dal Makhani", price: 190, image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=400&q=80", isVeg: true },
          { id: 112, name: "Paneer Butter Masala", price: 240, image: "https://images.unsplash.com/photo-1567188040759-fbca1883ed6d?auto=format&fit=crop&w=400&q=80", isVeg: true },
          { id: 113, name: "Mix Veg", price: 170, image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=400&q=80", isVeg: true },
          { id: 114, name: "Jeera Rice", price: 130, image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=400&q=80", isVeg: true },
          { id: 115, name: "Veg Pulao", price: 160, image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=400&q=80", isVeg: true },
      ],
      "Breads": [
          { id: 116, name: "Butter Tandoori Roti", price: 25, image: "https://images.unsplash.com/photo-1534422298391-e4f8c170db0a?auto=format&fit=crop&w=400&q=80", isVeg: true },
          { id: 117, name: "Butter Naan", price: 55, image: "https://images.unsplash.com/photo-1534422298391-e4f8c170db0a?auto=format&fit=crop&w=400&q=80", isVeg: true },
          { id: 118, name: "Garlic Naan", price: 65, image: "https://images.unsplash.com/photo-1534422298391-e4f8c170db0a?auto=format&fit=crop&w=400&q=80", isVeg: true },
          { id: 119, name: "Lachha Paratha", price: 45, image: "https://images.unsplash.com/photo-1534422298391-e4f8c170db0a?auto=format&fit=crop&w=400&q=80", isVeg: true },
      ],
      "Desserts": [
          { id: 120, name: "Gulab Jamun (2 pcs)", price: 60, image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=400&q=80", isVeg: true },
          { id: 121, name: "Rasmalai (2 pcs)", price: 85, image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=400&q=80", isVeg: true },
          { id: 122, name: "Kaju Katli (250g)", price: 250, image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=400&q=80", isVeg: true },
      ],
      "Beverages": [
          { id: 123, name: "Sweet Lassi", price: 70, image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=400&q=80", isVeg: true },
          { id: 124, name: "Masala Chai", price: 30, image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=400&q=80", isVeg: true },
          { id: 125, name: "Cold Coffee", price: 110, image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=400&q=80", isVeg: true },
      ]
  },
  2: {
      "Bestsellers": [
          { id: 201, name: "Raj Kachori", price: 159, image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true },
          { id: 202, name: "Pav Bhaji", price: 169, image: "https://images.unsplash.com/photo-1626132647523-66f5bf3a1050?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true },
          { id: 203, name: "Dahi Bhalla", price: 120, image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true },
          { id: 204, name: "Samosa", price: 40, image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true },
          { id: 205, name: "Veg Manchurian", price: 180, image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true },
      ]
  },
  3: {
      "Bestsellers": [
          { id: 301, name: "Steamed Veg Momos", price: 149, image: "https://images.unsplash.com/photo-1534422298391-e4f8c170db0a?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true },
          { id: 302, name: "Chicken Momos", price: 179, image: "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=400&q=80", isVeg: false, isBestseller: true },
          { id: 303, name: "Fried Momos", price: 199, image: "https://images.unsplash.com/photo-1534422298391-e4f8c170db0a?auto=format&fit=crop&w=400&q=80", isVeg: false, isBestseller: true },
          { id: 304, name: "Noodles", price: 160, image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true },
          { id: 305, name: "Fried Rice", price: 150, image: "https://images.unsplash.com/photo-1512058560366-cd2427ff06bd?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true },
      ]
  },
  4: {
      "Bestsellers": [
          { id: 401, name: "Chicken Biryani", price: 349, image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=400&q=80", isVeg: false, isBestseller: true },
          { id: 403, name: "Paneer Biryani", price: 279, image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true },
          { id: 404, name: "Veg Dum Biryani", price: 260, image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true },
      ]
  },
  5: {
      "Bestsellers": [
          { id: 501, name: "Crispy Veg Whopper", price: 149, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true },
          { id: 502, name: "Chicken Whopper", price: 199, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80", isVeg: false, isBestseller: true },
          { id: 503, name: "Chicken Royale", price: 169, image: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=400&q=80", isVeg: false, isBestseller: true },
      ]
  },
  6: {
      "Bestsellers": [
          { id: 601, name: "Margherita Pizza", price: 199, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true },
          { id: 602, name: "Farmhouse Pizza", price: 349, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true },
          { id: 604, name: "Garlic Breadsticks", price: 109, image: "https://images.unsplash.com/photo-1573140401552-3fab0b8e4e32?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true },
      ]
  },
  7: {
      "Bestsellers": [
          { id: 701, name: "Veggie Delite", price: 179, image: "https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true },
          { id: 702, name: "Chicken Teriyaki", price: 239, image: "https://images.unsplash.com/photo-1554433607-66b5a31b6ebb?auto=format&fit=crop&w=400&q=80", isVeg: false, isBestseller: true },
      ]
  },
  8: {
      "Bestsellers": [
          { id: 801, name: "Java Chip Frappuccino", price: 345, image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true },
          { id: 802, name: "Caffè Latte", price: 285, image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true },
      ]
  },
  9: {
      "Bestsellers": [
          { id: 901, name: "Special Biryani", price: 399, image: "https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=400&q=80", isVeg: false, isBestseller: true },
          { id: 903, name: "Chicken 65", price: 229, image: "https://images.unsplash.com/photo-1610057099443-fde6c99db9e1?auto=format&fit=crop&w=400&q=80", isVeg: false, isBestseller: true },
      ]
  },
  10: {
      "Bestsellers": [
          { id: 1001, name: "Quinoa Bowl", price: 299, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true },
          { id: 1002, name: "Salad Bowl", price: 310, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true },
      ]
  },
  11: {
      "Bestsellers": [
          { id: 1101, name: "McChicken Burger", price: 149, image: "https://images.unsplash.com/photo-1586816001966-79b736744398?auto=format&fit=crop&w=400&q=80", isVeg: false, isBestseller: true },
          { id: 1102, name: "Big Mac", price: 329, image: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=400&q=80", isVeg: false, isBestseller: true },
      ]
  },
  12: {
      "Bestsellers": [
          { id: 1201, name: "Pan Pizza", price: 249, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true },
          { id: 1203, name: "White Pasta", price: 229, image: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true },
      ]
  },
  13: {
      "Bestsellers": [
          { id: 1301, name: "Chocolate Ice Cream", price: 149, image: "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true },
          { id: 1303, name: "Mississippi Mud", price: 179, image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=400&q=80", isVeg: true, isBestseller: true },
      ]
  },
};

export const tiffinProviders = [
  {
      id: 101,
      name: "Mom's Kitchen Tiffin",
      logo: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=200&q=80',
      bgColor: '#FFFFFF',
      rating: 4.8,
      reviews: '2k+',
      pricePerMeal: '80',
      cuisines: ['Home-style', 'North Indian'],
      bannerImage: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
      isPureVeg: true,
      isVerified: true,
      foodType: 'veg',
      shortDesc: "Home cooked meals daily.",
      moreInfo: { openNow: true, closesAt: '9:00 PM', opensAt: '8:00 AM', address: 'Sector 62, Noida' },
  },
  {
      id: 102,
      name: "Fit & Fresh Meals",
      logo: 'https://images.unsplash.com/photo-1490818387583-1b5f2223d20d?auto=format&fit=crop&w=200&q=80',
      bgColor: '#FFFFFF',
      rating: 4.5,
      reviews: '1.5k+',
      pricePerMeal: '120',
      cuisines: ['Diet', 'Healthy'],
      bannerImage: 'https://images.unsplash.com/photo-1490818387583-1b5f2223d20d?auto=format&fit=crop&w=800&q=80',
      isPureVeg: false,
      isVerified: true,
      foodType: 'both',
      shortDesc: "Nutritious meal plans.",
      moreInfo: { openNow: true, closesAt: '10:00 PM', opensAt: '7:00 AM', address: 'Sector 50, Noida' },
  }
];

export const tiffinPlans = {
  101: {
      plans: [
          { id: 'p1', name: '7 Days Trial', duration: 7, pricePerMeal: 85, tagline: 'Perfect for starters' },
          { id: 'p2', name: '15 Days Basic', duration: 15, pricePerMeal: 80, tagline: 'Most popular', popular: true },
          { id: 'p3', name: '30 Days Monthly', duration: 30, pricePerMeal: 75, tagline: 'Best Value' }
      ],
      menu: {
          'Mon': { lunch: 'Aloo Gobi, Dal Tadka, 4 Roti, Salad', dinner: 'Kadhi Pakora, Rice, 2 Roti' },
          'Tue': { lunch: 'Rajma, Rice, Mix Veg, 2 Roti', dinner: 'Paneer Bhurji, Dal Makhani, 4 Roti' },
          'Wed': { lunch: 'Chole, Bhature/Roti, Rice', dinner: 'Lauki Kofta, Dal, 4 Roti' },
          'Thu': { lunch: 'Matar Paneer, Dal, 4 Roti', dinner: 'Khichdi, Papad, Pickle, Curd' },
          'Fri': { lunch: 'Bhindi Masala, Dal, 4 Roti', dinner: 'Aloo Matar, Dal Tadka, 4 Roti' },
          'Sat': { lunch: 'Special Thali (Paneer Butter Masala, Dal, Dessert)', dinner: 'Mix Dal, Jeera Aloo, 4 Roti' },
          'Sun': { lunch: 'Puri Sabzi, Halwa', dinner: 'No Meals Available' }
      }
  },
  102: {
      plans: [
          { id: 'p101', name: 'Weekly Keto', duration: 7, pricePerMeal: 130, tagline: 'Low carb plan' },
          { id: 'p102', name: 'Monthly Balanced', duration: 30, pricePerMeal: 110, tagline: 'High protein', popular: true }
      ],
      menu: {
          'Mon': { lunch: 'Grilled Chicken Breasts, Quinoa Salad', dinner: 'Paneer Tikka Salad, Boiled Veggies' },
          'Tue': { lunch: 'Brown Rice, Tofu Curry', dinner: 'Chicken Soup, Sauteed Greens' },
          'Wed': { lunch: 'Egg Whites, Multigrain Roti', dinner: 'Fish Curry, Millet Rice' },
          'Thu': { lunch: 'Lentil Soup, Mixed Greens', dinner: 'Grilled Soya Chaap, Side Salad' },
          'Fri': { lunch: 'Chicken Oat Bowl', dinner: 'Quinoa Khichdi' },
          'Sat': { lunch: 'Multigrain Pasta with Veggies', dinner: 'Boiled Chicken Salad' },
          'Sun': { lunch: 'Healthy Pizza Slice', dinner: 'Fruit Bowl, Nuts' }
      }
  }
};
