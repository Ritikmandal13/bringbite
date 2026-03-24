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
      bannerImage: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&q=80',
      isPureVeg: true,
      isVerified: true,
      offers: [
        { id: 'o1', text: '50% off up to ₹100', code: 'WELCOME50' },
        { id: 'o2', text: '₹30 off on orders above ₹299', code: 'SAVE30' },
        { id: 'o3', text: 'Free delivery on first order', code: 'FREEDEL' },
      ],
      moreInfo: {
        openNow: true,
        closesAt: '11:00 PM',
        opensAt: '9:00 AM',
        address: 'Shop 12-14, DLF Mall of India, Sector 18, Noida, UP 201301',
        phone: '+91 120 4567890',
        fssai: '13621011000742',
        costForTwo: 400,
      },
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
      bannerImage: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&q=80',
      isPureVeg: true,
      isVerified: true,
      offers: [
        { id: 'o1', text: '20% off up to ₹75', code: 'BKV20' },
      ],
      moreInfo: {
        openNow: true, closesAt: '10:30 PM', opensAt: '8:00 AM',
        address: 'GF-03, Logix City Centre, Sector 32, Noida, UP 201301',
        phone: '+91 120 2345678', fssai: '13621011000856', costForTwo: 350,
      },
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
      cuisines: ['Chinese', 'Fast Food'],
      bannerImage: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800&q=80',
      isPureVeg: false,
      isVerified: false,
      offers: [
        { id: 'o1', text: '30% off up to ₹120', code: 'WOW30' },
        { id: 'o2', text: 'Buy 2 Get 1 Free on Momos', code: 'B2G1' },
      ],
      moreInfo: {
        openNow: true, closesAt: '11:00 PM', opensAt: '11:00 AM',
        address: 'FC-09, Gardens Galleria Mall, Sector 38, Noida, UP 201301',
        phone: '+91 98765 43210', fssai: '13621011001234', costForTwo: 250,
      },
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
      bannerImage: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&q=80',
      isPureVeg: false,
      isVerified: true,
      offers: [
        { id: 'o1', text: '₹50 off above ₹499', code: 'BBK50' },
      ],
      moreInfo: {
        openNow: false, closesAt: '10:00 PM', opensAt: '11:00 AM',
        address: 'Plot 45, Sector 62, Noida, UP 201309',
        phone: '+91 98111 22334', fssai: '13621011000567', costForTwo: 600,
      },
  },
  {
      id: 5,
      name: 'Burger King',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Burger_King_logo_%281999%29.svg/220px-Burger_King_logo_%281999%29.svg.png',
      bgColor: '#FFFFFF',
      rating: 4.1,
      reviews: '10k+',
      deliveryTime: '20-25',
      price: '₹180 FOR ONE',
      cuisines: ['Burgers', 'Fast Food'],
      bannerImage: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80',
      isPureVeg: false, isVerified: true,
      offers: [{ id: 'o1', text: 'Flat ₹80 off on Whoppers', code: 'WHOPPER' }],
      moreInfo: { openNow: true, closesAt: '12:00 AM', opensAt: '10:00 AM', address: 'Ground Floor, DLF Mall, Sector 18, Noida', phone: '+91 120 9876543', fssai: '13621011001567', costForTwo: 400 },
  },
  {
      id: 6,
      name: 'Dominos Pizza',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/74/Dominos_pizza_logo.svg/220px-Dominos_pizza_logo.svg.png',
      bgColor: '#FFFFFF',
      rating: 4.3,
      reviews: '20k+',
      deliveryTime: '25-30',
      price: '₹250 FOR ONE',
      cuisines: ['Pizza', 'Italian'],
      bannerImage: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80',
      isPureVeg: false, isVerified: true,
      offers: [{ id: 'o1', text: '40% off up to ₹100', code: 'DOM40' }],
      moreInfo: { openNow: true, closesAt: '11:30 PM', opensAt: '10:30 AM', address: 'Sector 50, Noida', phone: '+91 1800 123 1123', fssai: '13621011001890', costForTwo: 500 },
  },
  {
      id: 7,
      name: 'Subway',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Subway_2016_logo.svg/220px-Subway_2016_logo.svg.png',
      bgColor: '#FFFFFF',
      rating: 4.0,
      reviews: '6k+',
      deliveryTime: '15-20',
      price: '₹200 FOR ONE',
      cuisines: ['Healthy', 'Fast Food'],
      bannerImage: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?w=800&q=80',
      isPureVeg: false, isVerified: true, offers: [],
      moreInfo: { openNow: true, closesAt: '10:00 PM', opensAt: '9:00 AM', address: 'Sector 18, Noida', phone: '+91 120 555 6677', fssai: '13621011002345', costForTwo: 400 },
  },
  {
      id: 8,
      name: 'Starbucks',
      logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/d/d3/Starbucks_Corporation_Logo_2011.svg/220px-Starbucks_Corporation_Logo_2011.svg.png',
      bgColor: '#FFFFFF',
      rating: 4.4,
      reviews: '9k+',
      deliveryTime: '15-20',
      price: '₹350 FOR ONE',
      cuisines: ['Cafe', 'Desserts', 'Beverages'],
      bannerImage: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80',
      isPureVeg: false, isVerified: true, offers: [],
      moreInfo: { openNow: true, closesAt: '11:00 PM', opensAt: '8:00 AM', address: 'DLF Mall, Sector 18, Noida', phone: '+91 120 333 4455', fssai: '13621011003456', costForTwo: 700 },
  },
  {
      id: 9,
      name: 'Paradise Biryani',
      logo: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=100&q=60',
      bgColor: '#FFFFFF',
      rating: 4.7,
      reviews: '18k+',
      deliveryTime: '35-40',
      price: '₹280 FOR ONE',
      cuisines: ['Biryani', 'North Indian'],
      bannerImage: 'https://images.unsplash.com/photo-1589302168068-9646ce49d3ae?w=800&q=80',
      isPureVeg: false, isVerified: true, offers: [],
      moreInfo: { openNow: true, closesAt: '10:30 PM', opensAt: '11:00 AM', address: 'Sector 62, Noida', phone: '+91 98765 11223', fssai: '13621011004567', costForTwo: 550 },
  },
  {
      id: 10,
      name: 'The Bowl Company',
      logo: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=100&q=60',
      bgColor: '#FFFFFF',
      rating: 4.3,
      reviews: '4k+',
      deliveryTime: '25-30',
      price: '₹220 FOR ONE',
      cuisines: ['Healthy', 'Salads'],
      bannerImage: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80',
      isPureVeg: true, isVerified: false, offers: [],
      moreInfo: { openNow: true, closesAt: '9:00 PM', opensAt: '9:00 AM', address: 'Sector 44, Noida', phone: '+91 98765 44556', fssai: '13621011005678', costForTwo: 450 },
  },
  {
      id: 11,
      name: "McDonald's",
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/McDonald%27s_Golden_Arches.svg/220px-McDonald%27s_Golden_Arches.svg.png',
      bgColor: '#FFFFFF',
      rating: 4.2,
      reviews: '25k+',
      deliveryTime: '15-20',
      price: '₹150 FOR ONE',
      cuisines: ['Burgers', 'Fast Food'],
      bannerImage: 'https://images.unsplash.com/photo-1586816001966-79b736744398?w=800&q=80',
      isPureVeg: false, isVerified: true, offers: [],
      moreInfo: { openNow: true, closesAt: '12:00 AM', opensAt: '8:00 AM', address: 'Sector 18, Noida', phone: '+91 1800 244 0033', fssai: '13621011006789', costForTwo: 350 },
  },
  {
      id: 12,
      name: 'Pizza Hut',
      logo: 'https://upload.wikimedia.org/wikipedia/sco/thumb/d/d2/Pizza_Hut_logo.svg/220px-Pizza_Hut_logo.svg.png',
      bgColor: '#FFFFFF',
      rating: 4.1,
      reviews: '14k+',
      deliveryTime: '30-35',
      price: '₹300 FOR ONE',
      cuisines: ['Pizza', 'Italian'],
      bannerImage: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80',
      isPureVeg: false, isVerified: true, offers: [],
      moreInfo: { openNow: true, closesAt: '11:00 PM', opensAt: '11:00 AM', address: 'Sector 32, Noida', phone: '+91 120 4455667', fssai: '13621011007890', costForTwo: 600 },
  },
  {
      id: 13,
      name: 'Baskin Robbins',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d9/Baskin-Robbins_logo.svg/220px-Baskin-Robbins_logo.svg.png',
      bgColor: '#FFFFFF',
      rating: 4.5,
      reviews: '7k+',
      deliveryTime: '20-25',
      price: '₹200 FOR ONE',
      cuisines: ['Desserts', 'Cafe'],
      bannerImage: 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=800&q=80',
      isPureVeg: true, isVerified: true, offers: [],
      moreInfo: { openNow: true, closesAt: '10:00 PM', opensAt: '11:00 AM', address: 'Sector 50, Noida', phone: '+91 120 2233445', fssai: '13621011008901', costForTwo: 400 },
  },
];

export const pastOrders = [
  { id: 'po1', itemName: 'Special Thali', restaurantName: "Haldiram's", restaurantId: 1, price: 299, image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=400&fit=crop' },
  { id: 'po2', itemName: 'Chicken Biryani', restaurantName: 'Biryani By Kilo', restaurantId: 4, price: 349, image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=400&fit=crop' },
  { id: 'po3', itemName: 'Veg Momo (8pc)', restaurantName: 'Wow! Momo', restaurantId: 3, price: 149, image: 'https://images.unsplash.com/photo-1534422298391-e4f8c170db06?w=400&h=400&fit=crop' },
  { id: 'po4', itemName: 'Whopper Meal', restaurantName: 'Burger King', restaurantId: 5, price: 259, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=400&fit=crop' },
];

export const menuItems = {
  1: {
      "Bestsellers": [
          { id: 101, name: "Special Thali", price: 299, description: "Paneer, Dal, Mix Veg, Raita, 2 Roti, Rice, Sweet. A wholesome meal.", image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=400&fit=crop", isVeg: true, isBestseller: true },
          { id: 103, name: "Chole Bhature", price: 180, description: "Spicy chickpea curry served with two fluffy bhaturas", image: "https://images.unsplash.com/photo-1626132647523-66f5bf3a1050?w=400&h=400&q=80", isVeg: true, isBestseller: true },
      ],
      "Main Course": [
          { id: 102, name: "Paneer Tikka Masala", price: 249, description: "Grilled cottage cheese in rich, creamy tomato gravy with aromatic spices", image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=400&fit=crop", isVeg: true, isCustomizable: true, customizations: [
              { groupName: 'Choose Size', required: true, type: 'radio', options: [{ name: 'Regular', price: 0 }, { name: 'Large', price: 60 }] },
              { groupName: 'Add Extras', required: false, type: 'checkbox', options: [{ name: 'Extra Paneer', price: 40 }, { name: 'Extra Gravy', price: 20 }, { name: 'Butter Naan', price: 35 }] },
          ] },
          { id: 106, name: "Dal Makhani", price: 210, description: "Creamy black lentils slow-cooked overnight with butter and cream", image: "https://images.unsplash.com/photo-1544281679-53e0f878997a?w=400&h=400&fit=crop", isVeg: true },
          { id: 107, name: "Kadai Paneer", price: 269, description: "Fresh cottage cheese cooked with capsicum and onions in kadai masala", image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400&h=400&fit=crop", isVeg: true },
      ],
      "Breads": [
          { id: 108, name: "Butter Naan", price: 45, description: "Soft naan bread brushed with butter", image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&h=400&fit=crop", isVeg: true },
          { id: 109, name: "Garlic Naan", price: 55, description: "Soft naan bread infused with garlic and herbs", isVeg: true },
          { id: 110, name: "Tandoori Roti", price: 25, description: "Whole wheat bread baked in tandoor oven", isVeg: true },
      ],
      "Desserts": [
          { id: 111, name: "Gulab Jamun (2 pcs)", price: 89, description: "Soft milk dumplings soaked in rose-cardamom sugar syrup", image: "https://images.unsplash.com/photo-1589119908995-c6837fa14848?w=400&h=400&fit=crop", isVeg: true, isBestseller: true },
          { id: 112, name: "Rasgulla (2 pcs)", price: 79, description: "Spongy cottage cheese balls in light sugar syrup", image: "https://images.unsplash.com/photo-1601303516-67b0cfde7d4a?w=400&h=400&fit=crop", isVeg: true },
      ]
  },
  3: {
      "Bestsellers": [
          { id: 301, name: "Steamed Veg Momos (8 pcs)", price: 149, description: "Classic steamed momos filled with fresh vegetables and served with spicy red chutney", image: "https://images.unsplash.com/photo-1534422298391-e4f8c170db06?w=400&h=400&fit=crop", isVeg: true, isBestseller: true, isCustomizable: true, customizations: [
              { groupName: 'Choose Type', required: true, type: 'radio', options: [{ name: 'Steamed', price: 0 }, { name: 'Fried', price: 20 }, { name: 'Pan-Fried', price: 20 }] },
          ] },
          { id: 302, name: "Chicken Momos (8 pcs)", price: 179, description: "Juicy chicken-filled momos with signature chili oil dip", image: "https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?w=400&h=400&fit=crop", isVeg: false, isBestseller: true },
      ],
      "Noodles": [
          { id: 303, name: "Veg Hakka Noodles", price: 169, description: "Wok-tossed noodles with fresh vegetables in soy sauce", image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&h=400&fit=crop", isVeg: true },
          { id: 304, name: "Chicken Chow Mein", price: 199, description: "Crispy noodles topped with chicken and vegetables in thick sauce", isVeg: false },
      ],
      "Rice Bowls": [
          { id: 305, name: "Veg Fried Rice", price: 159, description: "Fragrant rice wok-tossed with seasonal vegetables", image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400&h=400&fit=crop", isVeg: true },
          { id: 306, name: "Chicken Fried Rice", price: 189, description: "Classic fried rice with tender chicken pieces", isVeg: false },
      ],
  },
  4: {
      "Bestsellers": [
          { id: 401, name: "Hyderabadi Chicken Biryani", price: 349, description: "Slow-cooked dum biryani with tender chicken, saffron, and aromatic spices served in a handi", image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=400&fit=crop", isVeg: false, isBestseller: true, discountedPrice: 299 },
          { id: 402, name: "Lucknowi Chicken Biryani", price: 379, description: "Fragrant light biryani with pull-apart chicken and potatoes", image: "https://images.unsplash.com/photo-1589302168068-9646ce49d3ae?w=400&h=400&fit=crop", isVeg: false, isBestseller: true },
      ],
      "Veg Biryani": [
          { id: 403, name: "Paneer Biryani", price: 279, description: "Aromatic basmati rice layered with marinated paneer and spices", image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=400&fit=crop", isVeg: true, isCustomizable: true, customizations: [
              { groupName: 'Choose Size', required: true, type: 'radio', options: [{ name: 'Half (1 person)', price: 0 }, { name: 'Full (2-3 persons)', price: 150 }] },
              { groupName: 'Spice Level', required: true, type: 'radio', options: [{ name: 'Mild', price: 0 }, { name: 'Medium', price: 0 }, { name: 'Spicy', price: 0 }] },
          ] },
          { id: 404, name: "Veg Dum Biryani", price: 249, description: "Mixed vegetable biryani slow-cooked in sealed pot", isVeg: true },
      ],
      "Sides": [
          { id: 405, name: "Raita", price: 49, description: "Cool yogurt with fresh cucumber and spices", isVeg: true },
          { id: 406, name: "Mirchi Ka Salan", price: 89, description: "Tangy peanut-sesame curry with green chillies", image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=400&fit=crop", isVeg: true },
          { id: 407, name: "Kheer", price: 99, description: "Creamy rice pudding with cardamom, nuts, and saffron", isVeg: true },
      ],
  },
  5: {
      "Bestsellers": [
          { id: 501, name: "Whopper", price: 199, description: "Flame-grilled beef patty with fresh lettuce, tomatoes, onions, and signature sauce", image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=400&fit=crop", isVeg: false, isBestseller: true, isCustomizable: true, customizations: [
              { groupName: 'Make it a Meal', required: false, type: 'radio', options: [{ name: 'Burger Only', price: 0 }, { name: 'Meal (Fries + Drink)', price: 80 }] },
          ] },
          { id: 502, name: "Veg Whopper", price: 179, description: "Crispy veg patty with fresh veggies and creamy mayo", image: "https://images.unsplash.com/photo-1586816001966-79b736744398?w=400&h=400&fit=crop", isVeg: true, isBestseller: true },
      ],
      "Chicken": [
          { id: 503, name: "Chicken Royale", price: 169, description: "Crispy chicken patty with tangy mayo and lettuce", image: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=400&h=400&fit=crop", isVeg: false },
          { id: 504, name: "BK Chicken Burger", price: 99, description: "Classic chicken burger with creamy sauce", isVeg: false },
      ],
      "Sides": [
          { id: 505, name: "French Fries (Regular)", price: 89, description: "Golden crispy fries seasoned with salt", image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&h=400&fit=crop", isVeg: true },
          { id: 506, name: "Onion Rings", price: 99, description: "Crispy battered onion rings", isVeg: true },
      ],
      "Beverages": [
          { id: 507, name: "Coca-Cola (Regular)", price: 69, description: "Chilled cola", isVeg: true },
          { id: 508, name: "Chocolate Shake", price: 129, description: "Thick chocolate milkshake", image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400&h=400&fit=crop", isVeg: true },
      ],
  },
};

export const tiffinProviders = [
  {
      id: 101,
      name: "Mom's Kitchen Tiffin",
      logo: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=200&h=200&fit=crop',
      bgColor: '#FFFFFF',
      rating: 4.8,
      reviews: '2k+',
      pricePerMeal: '80',
      cuisines: ['Home-style', 'North Indian'],
      bannerImage: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&q=80',
      isPureVeg: true,
      isVerified: true,
      foodType: 'veg',
      shortDesc: "Authentic home cooked meals delivered fresh daily.",
      moreInfo: { openNow: true, closesAt: '9:00 PM', opensAt: '8:00 AM', address: 'Sector 62, Noida' },
  },
  {
      id: 102,
      name: "Fit & Fresh Meals",
      logo: 'https://images.unsplash.com/photo-1490818387583-1b5f2223d20d?w=200&h=200&fit=crop',
      bgColor: '#FFFFFF',
      rating: 4.5,
      reviews: '1.5k+',
      pricePerMeal: '120',
      cuisines: ['Diet', 'Healthy'],
      bannerImage: 'https://images.unsplash.com/photo-1490818387583-1b5f2223d20d?w=800&q=80',
      isPureVeg: false,
      isVerified: true,
      foodType: 'both',
      shortDesc: "Calorie counted nutritious meals for fitness enthusiasts.",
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
