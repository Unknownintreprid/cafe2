// ===== MOCK DATA =====
const CATEGORIES = [
  { id: 'hot-coffee', name: 'Hot Coffee', emoji: '☕' },
  { id: 'cold-coffee', name: 'Cold Coffee', emoji: '🧊' },
  { id: 'teas', name: 'Teas & Infusions', emoji: '🍵' },
  { id: 'pastries', name: 'Pastries & Bakery', emoji: '🥐' },
  { id: 'sandwiches', name: 'Sandwiches', emoji: '🥪' },
  { id: 'desserts', name: 'Desserts', emoji: '🍰' },
  { id: 'smoothies', name: 'Smoothies', emoji: '🥤' },
];

const MENU_ITEMS = [
  // Hot Coffee
  { id: 1, name: 'Signature Espresso', category: 'hot-coffee', price: 149, emoji: '☕', description: 'Rich double-shot espresso with velvet crema', vegetarian: true, specialty: true, bestSeller: true, available: true },
  { id: 2, name: 'Caramel Macchiato', category: 'hot-coffee', price: 229, emoji: '☕', description: 'Espresso with steamed milk and caramel drizzle', vegetarian: true, specialty: true, bestSeller: true, available: true },
  { id: 3, name: 'Flat White', category: 'hot-coffee', price: 199, emoji: '☕', description: 'Intense espresso with silky micro-foam', vegetarian: true, specialty: false, bestSeller: false, available: true },
  { id: 4, name: 'Hazelnut Latte', category: 'hot-coffee', price: 219, emoji: '☕', description: 'Espresso with hazelnut syrup and steamed milk', vegetarian: true, specialty: true, bestSeller: false, available: true },
  { id: 5, name: 'Americano', category: 'hot-coffee', price: 139, emoji: '☕', description: 'Espresso diluted with hot water', vegetarian: true, specialty: false, bestSeller: false, available: true },
  // Cold Coffee
  { id: 6, name: 'Cold Brew', category: 'cold-coffee', price: 249, emoji: '🧋', description: '18-hour slow-steeped cold brew', vegetarian: true, specialty: true, bestSeller: true, available: true },
  { id: 7, name: 'Iced Caramel Latte', category: 'cold-coffee', price: 259, emoji: '🧋', description: 'Espresso, caramel, milk over ice', vegetarian: true, specialty: false, bestSeller: true, available: true },
  { id: 8, name: 'Frappuccino', category: 'cold-coffee', price: 279, emoji: '🥤', description: 'Blended espresso with cream and ice', vegetarian: true, specialty: true, bestSeller: false, available: true },
  { id: 9, name: 'Nitro Cold Brew', category: 'cold-coffee', price: 299, emoji: '🧋', description: 'Cold brew infused with nitrogen', vegetarian: true, specialty: true, bestSeller: false, available: true },
  { id: 10, name: 'Vanilla Iced Coffee', category: 'cold-coffee', price: 219, emoji: '🧋', description: 'Classic iced coffee with vanilla', vegetarian: true, specialty: false, bestSeller: false, available: true },
  // Teas
  { id: 11, name: 'Masala Chai', category: 'teas', price: 99, emoji: '🍵', description: 'Spiced Indian tea with ginger and cardamom', vegetarian: true, specialty: true, bestSeller: true, available: true },
  { id: 12, name: 'Matcha Latte', category: 'teas', price: 229, emoji: '🍵', description: 'Ceremonial grade matcha with oat milk', vegetarian: true, specialty: true, bestSeller: false, available: true },
  { id: 13, name: 'Earl Grey', category: 'teas', price: 129, emoji: '🍵', description: 'Premium bergamot-scented black tea', vegetarian: true, specialty: false, bestSeller: false, available: true },
  { id: 14, name: 'Chamomile Honey', category: 'teas', price: 149, emoji: '🌼', description: 'Soothing chamomile with local honey', vegetarian: true, specialty: false, bestSeller: false, available: true },
  // Pastries
  { id: 15, name: 'Butter Croissant', category: 'pastries', price: 169, emoji: '🥐', description: 'Flaky French-style butter croissant', vegetarian: true, specialty: false, bestSeller: true, available: true },
  { id: 16, name: 'Cinnamon Roll', category: 'pastries', price: 199, emoji: '🌀', description: 'Warm cinnamon swirl with cream cheese glaze', vegetarian: true, specialty: true, bestSeller: true, available: true },
  { id: 17, name: 'Blueberry Muffin', category: 'pastries', price: 149, emoji: '🫐', description: 'Bursting with fresh blueberries', vegetarian: true, specialty: false, bestSeller: false, available: true },
  { id: 18, name: 'Almond Danish', category: 'pastries', price: 189, emoji: '🥐', description: 'Puff pastry with almond frangipane', vegetarian: true, specialty: true, bestSeller: false, available: true },
  // Sandwiches
  { id: 19, name: 'Avocado Toast', category: 'sandwiches', price: 329, emoji: '🥑', description: 'Sourdough with avocado, poached egg & chili flakes', vegetarian: true, specialty: true, bestSeller: true, available: true },
  { id: 20, name: 'Club Sandwich', category: 'sandwiches', price: 389, emoji: '🥪', description: 'Grilled chicken, bacon, avocado, tomato', vegetarian: false, specialty: false, bestSeller: false, available: true },
  { id: 21, name: 'Caprese Panini', category: 'sandwiches', price: 309, emoji: '🧀', description: 'Fresh mozzarella, tomato, basil pesto', vegetarian: true, specialty: true, bestSeller: false, available: true },
  { id: 22, name: 'BLT on Sourdough', category: 'sandwiches', price: 349, emoji: '🥪', description: 'Crispy bacon, lettuce, tomato', vegetarian: false, specialty: false, bestSeller: false, available: true },
  // Desserts
  { id: 23, name: 'Tiramisu', category: 'desserts', price: 289, emoji: '🍰', description: 'Classic Italian with espresso-soaked ladyfingers', vegetarian: true, specialty: true, bestSeller: true, available: true },
  { id: 24, name: 'Chocolate Lava Cake', category: 'desserts', price: 319, emoji: '🍫', description: 'Warm dark chocolate cake with molten center', vegetarian: true, specialty: true, bestSeller: true, available: true },
  { id: 25, name: 'Cheesecake', category: 'desserts', price: 259, emoji: '🍰', description: 'Creamy New York style cheesecake', vegetarian: true, specialty: false, bestSeller: false, available: true },
  { id: 26, name: 'Crème Brûlée', category: 'desserts', price: 299, emoji: '✨', description: 'Classic French custard with caramelized sugar', vegetarian: true, specialty: true, bestSeller: false, available: true },
  // Smoothies
  { id: 27, name: 'Mango Sunrise', category: 'smoothies', price: 259, emoji: '🥭', description: 'Mango, orange, passion fruit blend', vegetarian: true, specialty: true, bestSeller: true, available: true },
  { id: 28, name: 'Berry Blast', category: 'smoothies', price: 279, emoji: '🫐', description: 'Mixed berries, banana, almond milk', vegetarian: true, specialty: false, bestSeller: false, available: true },
  { id: 29, name: 'Green Detox', category: 'smoothies', price: 289, emoji: '🥝', description: 'Spinach, kiwi, cucumber, mint', vegetarian: true, specialty: true, bestSeller: false, available: true },
];

// Simulate orders — 7 days of data (light enough for browser performance)
const SAMPLE_ORDERS = (() => {
  const statuses = ['pending', 'preparing', 'completed', 'completed', 'completed', 'cancelled'];
  const names = ['Alice Chen', 'Bob Smith', 'Carol Williams', 'David Kim', 'Emma Davis', 'Frank Lee', 'Grace Park'];
  const phones = ['555-0101', '555-0102', '555-0103'];
  const types = ['dine-in', 'takeaway'];
  const orders = [];
  let id = 1001;
  const now = Date.now();
  for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
    const dayOrders = Math.floor(Math.random() * 8) + 3;
    for (let o = 0; o < dayOrders; o++) {
      const itemCount = Math.floor(Math.random() * 3) + 1;
      const items = [];
      const usedIds = new Set();
      for (let i = 0; i < itemCount; i++) {
        let item;
        do { item = MENU_ITEMS[Math.floor(Math.random() * MENU_ITEMS.length)]; } while (usedIds.has(item.id));
        usedIds.add(item.id);
        items.push({ ...item, qty: Math.floor(Math.random() * 2) + 1 });
      }
      const total = items.reduce((s, it) => s + it.price * it.qty, 0);
      const ts = now - dayOffset * 86400000 - Math.floor(Math.random() * 36000000);
      orders.push({
        id: `ORD-${id++}`,
        customerName: names[Math.floor(Math.random() * names.length)],
        phone: phones[Math.floor(Math.random() * phones.length)],
        type: types[Math.floor(Math.random() * types.length)],
        items, total,
        status: dayOffset === 0
          ? statuses[Math.floor(Math.random() * statuses.length)]
          : (Math.random() < 0.8 ? 'completed' : 'cancelled'),
        timestamp: ts,
      });
    }
  }
  return orders.sort((a, b) => b.timestamp - a.timestamp);
})();
