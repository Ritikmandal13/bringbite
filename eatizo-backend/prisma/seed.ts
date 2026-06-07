import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding sample restaurant...\n');

  // ── 1. Create Categories ──────────────────────────────────────────
  const categoryData = [
    { name: 'Biryani', slug: 'biryani', description: 'Aromatic rice dishes', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400', sortOrder: 1 },
    { name: 'North Indian', slug: 'north-indian', description: 'Classic North Indian cuisine', image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400', sortOrder: 2 },
    { name: 'Chinese', slug: 'chinese', description: 'Indo-Chinese favorites', image: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=400', sortOrder: 3 },
    { name: 'Desserts', slug: 'desserts', description: 'Sweet treats', image: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400', sortOrder: 4 },
    { name: 'Beverages', slug: 'beverages', description: 'Refreshing drinks', image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400', sortOrder: 5 },
    { name: 'Starters', slug: 'starters', description: 'Appetizers & snacks', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400', sortOrder: 6 },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoryData) {
    const existing = await prisma.categories.findUnique({ where: { slug: cat.slug } });
    if (existing) {
      categories[cat.slug] = existing.id;
      console.log(`  ✓ Category "${cat.name}" already exists`);
    } else {
      const created = await prisma.categories.create({ data: cat });
      categories[cat.slug] = created.id;
      console.log(`  + Created category "${cat.name}"`);
    }
  }

  // ── 2. Create Restaurant ──────────────────────────────────────────
  const restaurantEmail = 'spicegarden@demo.com';
  const existing = await prisma.restaurants.findFirst({ where: { email: restaurantEmail } });

  if (existing) {
    console.log(`\n  ✓ Restaurant "Spice Garden" already exists (${existing.id})`);
    console.log('\n✅ Seed complete! Restaurant is ready to use.');
    return;
  }

  const hashedPassword = await bcrypt.hash('demo1234', 12);

  const restaurant = await (prisma.restaurants as any).create({
    data: {
      email: restaurantEmail,
      password: hashedPassword,
      businessName: 'Spice Garden',
      ownerName: 'Raj Malhotra',
      phone: '9876543210',
      type: 'RESTAURANT',
      address: '42, MG Road, Koramangala',
      city: 'Bangalore',
      state: 'Karnataka',
      pincode: '560095',
      shopNo: '42-A',
      floor: 'Ground Floor',
      landmark: 'Near Forum Mall',
      latitude: 12.9352,
      longitude: 77.6245,
      panNumber: 'ABCDE1234F',
      panName: 'Raj Malhotra',
      gstNumber: '29ABCDE1234F1Z5',
      fssaiNumber: '11223344556677',
      fssaiExpiry: new Date('2028-12-31'),
      accountHolderName: 'Raj Malhotra',
      accountNumber: '1234567890',
      bankName: 'HDFC Bank',
      ifscCode: 'HDFC0001234',
      accountType: 'Current',
      status: 'APPROVED',
      isActive: true,
      isEmailVerified: true,
      isPhoneVerified: true,
    },
  });

  console.log(`\n  + Created restaurant "Spice Garden" (${restaurant.id})`);

  // ── 3. Create Menu Items ──────────────────────────────────────────
  const menuItems = [
    // Biryani
    { name: 'Hyderabadi Chicken Biryani', description: 'Fragrant basmati rice layered with tender chicken, saffron & aromatic spices. Served with raita & salan.', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400', price: 299, veg: false, popular: true, categorySlug: 'biryani' },
    { name: 'Paneer Biryani', description: 'Aromatic basmati rice with marinated cottage cheese cubes and fresh herbs.', image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=400', price: 249, veg: true, popular: true, categorySlug: 'biryani' },
    { name: 'Mutton Biryani', description: 'Slow-cooked mutton with aged basmati rice, whole spices & caramelized onions.', image: 'https://images.unsplash.com/photo-1642821373181-696a54913e93?w=400', price: 379, veg: false, popular: false, categorySlug: 'biryani' },
    { name: 'Egg Biryani', description: 'Fluffy basmati rice with boiled eggs marinated in spicy masala.', image: 'https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?w=400', price: 199, veg: false, popular: false, categorySlug: 'biryani' },

    // North Indian
    { name: 'Butter Chicken', description: 'Tender chicken in a rich, creamy tomato-butter gravy. A timeless classic.', image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400', price: 329, veg: false, popular: true, categorySlug: 'north-indian' },
    { name: 'Dal Makhani', description: 'Black lentils slow-simmered overnight with butter, cream & aromatic spices.', image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400', price: 219, veg: true, popular: true, categorySlug: 'north-indian' },
    { name: 'Paneer Tikka Masala', description: 'Grilled cottage cheese cubes in a smoky, spiced tomato gravy.', image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400', price: 269, veg: true, popular: false, categorySlug: 'north-indian' },
    { name: 'Garlic Naan', description: 'Soft leavened bread topped with garlic & butter, baked in clay oven.', image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400', price: 69, veg: true, popular: true, categorySlug: 'north-indian' },
    { name: 'Tandoori Roti', description: 'Whole wheat bread baked in tandoor, perfect with any curry.', image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400', price: 35, veg: true, popular: false, categorySlug: 'north-indian' },

    // Chinese
    { name: 'Veg Manchurian', description: 'Crispy vegetable balls tossed in a tangy soy-chilli sauce.', image: 'https://images.unsplash.com/photo-1645696301019-35adcc0d1290?w=400', price: 189, veg: true, popular: true, categorySlug: 'chinese' },
    { name: 'Chicken Fried Rice', description: 'Wok-tossed rice with chicken, egg, vegetables & soy sauce.', image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400', price: 229, veg: false, popular: true, categorySlug: 'chinese' },
    { name: 'Hakka Noodles', description: 'Stir-fried noodles with fresh vegetables and Indo-Chinese sauces.', image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400', price: 179, veg: true, popular: false, categorySlug: 'chinese' },
    { name: 'Chilli Paneer', description: 'Crispy paneer cubes in a spicy bell pepper & soy sauce.', image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400', price: 219, veg: true, popular: false, categorySlug: 'chinese' },

    // Starters
    { name: 'Paneer Tikka', description: 'Marinated cottage cheese grilled to perfection with bell peppers & onions.', image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400', price: 249, veg: true, popular: true, categorySlug: 'starters' },
    { name: 'Chicken Seekh Kebab', description: 'Minced chicken kebabs with fresh herbs, grilled on skewers.', image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400', price: 279, veg: false, popular: false, categorySlug: 'starters' },

    // Desserts
    { name: 'Gulab Jamun (2 pcs)', description: 'Soft milk dumplings soaked in fragrant rose-cardamom sugar syrup.', image: 'https://images.unsplash.com/photo-1666190064816-bbc16c19eb8c?w=400', price: 99, veg: true, popular: true, categorySlug: 'desserts' },
    { name: 'Rasmalai', description: 'Flattened cottage cheese patties in sweetened, saffron-infused milk.', image: 'https://images.unsplash.com/photo-1645696301019-35adcc0d1290?w=400', price: 129, veg: true, popular: false, categorySlug: 'desserts' },

    // Beverages
    { name: 'Mango Lassi', description: 'Thick & creamy yogurt smoothie with fresh Alphonso mango pulp.', image: 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=400', price: 99, veg: true, popular: true, categorySlug: 'beverages' },
    { name: 'Masala Chaas', description: 'Spiced buttermilk with cumin, mint & a hint of chaat masala.', image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400', price: 59, veg: true, popular: false, categorySlug: 'beverages' },
  ];

  for (const item of menuItems) {
    const { categorySlug, ...rest } = item;
    await prisma.menu_items.create({
      data: {
        ...rest,
        restaurantId: restaurant.id,
        categoryId: categories[categorySlug],
        available: true,
        status: 'APPROVED',
      },
    });
    console.log(`  + Menu: ${item.name} (₹${item.price})`);
  }

  console.log(`\n✅ Seed complete!`);
  console.log(`   Restaurant: Spice Garden`);
  console.log(`   Email:      ${restaurantEmail}`);
  console.log(`   Password:   demo1234`);
  console.log(`   Menu Items: ${menuItems.length}`);
  console.log(`   Status:     APPROVED & Active`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
