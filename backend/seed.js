import 'dotenv/config';
import mongoose from 'mongoose';
import dns from 'dns';
import restaurantModel from './models/restaurantModel.js';
import foodModel from './models/foodModel.js';

dns.setServers(['8.8.8.8', '1.1.1.1']);

const seedData = async () => {
    await mongoose.connect(process.env.MONGO_URI, { dbName: 'DineAtDoor' });
    console.log('Connected to DineAtDoor DB');

    const existingRestaurants = await restaurantModel.countDocuments();
    if (existingRestaurants > 0) {
        console.log(`Already has ${existingRestaurants} restaurants. Skipping seed.`);
        process.exit(0);
    }

    const restaurants = await restaurantModel.insertMany([
        {
            name: "Spice Garden",
            description: "Authentic North Indian & Mughlai delicacies",
            image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600",
            rating: 4.5,
            location: "Delhi, Connaught Place",
            cuisine: ["North Indian", "Biryani", "Rolls"],
            isClosed: false,
            swiggyId: "rest_101",
            lat: 28.6315,
            lng: 77.2167
        },
        {
            name: "Green Bowl",
            description: "Fresh salads, healthy bowls & pure veg meals",
            image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600",
            rating: 4.3,
            location: "Delhi, Hauz Khas",
            cuisine: ["Salad", "Pure Veg", "Sandwich"],
            isClosed: false,
            swiggyId: "rest_102",
            lat: 28.5494,
            lng: 77.2001
        },
        {
            name: "Pasta & Co.",
            description: "Artisanal Italian pasta, noodles & desserts",
            image: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=600",
            rating: 4.6,
            location: "Mumbai, Bandra West",
            cuisine: ["Pasta", "Noodles", "Deserts"],
            isClosed: false,
            swiggyId: "rest_103",
            lat: 19.0596,
            lng: 72.8295
        },
        {
            name: "Sweet Tooth Bakery",
            description: "Freshly baked cakes, pastries & gourmet sandwiches",
            image: "https://images.unsplash.com/photo-1559925393-8be0ec4767c8?w=600",
            rating: 4.7,
            location: "Bangalore, Indiranagar",
            cuisine: ["Cake", "Deserts", "Sandwich"],
            isClosed: false,
            swiggyId: "rest_104",
            lat: 12.9784,
            lng: 77.6408
        }
    ]);

    const r1 = restaurants[0]._id.toString();
    const r2 = restaurants[1]._id.toString();
    const r3 = restaurants[2]._id.toString();
    const r4 = restaurants[3]._id.toString();

    await foodModel.insertMany([
        { name: "Paneer Tikka Roll", description: "Smoky grilled paneer wrapped in flaky paratha", price: 180, image: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=500", category: "Rolls", restaurantId: r1 },
        { name: "Chicken Kathi Roll", description: "Spiced chicken tikka rolled with mint chutney", price: 220, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=500", category: "Rolls", restaurantId: r1 },
        { name: "Veg Biryani Bowl", description: "Fragrant basmati rice cooked with garden vegetables", price: 250, image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500", category: "Pure Veg", restaurantId: r1 },
        { name: "Greek Salad", description: "Crisp cucumbers, tomatoes, olives and feta cheese", price: 190, image: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=500", category: "Salad", restaurantId: r2 },
        { name: "Caesar Salad", description: "Romaine lettuce with parmesan and crunchy croutons", price: 210, image: "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=500", category: "Salad", restaurantId: r2 },
        { name: "Grilled Veg Sandwich", description: "Loaded with bell peppers, cheese and pesto", price: 150, image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=500", category: "Sandwich", restaurantId: r2 },
        { name: "Creamy Alfredo Pasta", description: "Fettuccine tossed in rich garlic parmesan sauce", price: 280, image: "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=500", category: "Pasta", restaurantId: r3 },
        { name: "Arrabbiata Penne", description: "Spicy tomato basil sauce with olives", price: 260, image: "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=500", category: "Pasta", restaurantId: r3 },
        { name: "Hakka Noodles", description: "Wok-tossed noodles with crisp Asian veggies", price: 200, image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500", category: "Noodles", restaurantId: r3 },
        { name: "Chocolate Truffle Cake", description: "Rich dark chocolate ganache layered sponge", price: 320, image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500", category: "Cake", restaurantId: r4 },
        { name: "Blueberry Cheesecake", description: "Creamy baked cheesecake with blueberry compote", price: 290, image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=500", category: "Deserts", restaurantId: r4 },
        { name: "Club Sandwich", description: "Triple-decker toasted sandwich with fresh fillings", price: 170, image: "https://images.unsplash.com/photo-1567234669003-dce7a7a88821?w=500", category: "Sandwich", restaurantId: r4 }
    ]);

    console.log('Seeded 4 restaurants and 12 dishes successfully!');
    process.exit(0);
};

seedData().catch(err => {
    console.error(err);
    process.exit(1);
});
