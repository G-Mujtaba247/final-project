import mongoose from 'mongoose';
import Tour from './models/toursModel.js';
import dotenv from 'dotenv';

dotenv.config();

const sampleTours = [
    {
        image: '/uploads/kashmir.jpg',
        title: 'Kashmir Valley Tour',
        description: 'Explore the breathtaking beauty of Kashmir Valley with stunning landscapes and serene lakes.',
        price: '500',
        status: 'available',
        startDate: new Date('2026-05-01'),
        endDate: new Date('2026-05-10')
    },
    {
        image: '/uploads/northern.jfif',
        title: 'Northern Areas Adventure',
        description: 'Experience the thrill of Northern Pakistan with mountains, glaciers, and cultural sites.',
        price: '800',
        status: 'available',
        startDate: new Date('2026-07-15'),
        endDate: new Date('2026-07-25')
    },
    {
        image: '/uploads/balochistan.jpg',
        title: 'Balochistan Desert Safari',
        description: 'Discover the vast deserts and ancient civilizations of Balochistan.',
        price: '400',
        status: 'recent',
        startDate: new Date('2026-03-10'),
        endDate: new Date('2026-03-20')
    },
    {
        image: '/uploads/herritage.jpg',
        title: 'Punjab Heritage Tour',
        description: 'Visit historical sites and cultural landmarks in the heart of Punjab.',
        price: '300',
        status: 'available',
        startDate: new Date('2026-06-01'),
        endDate: new Date('2026-06-05')
    },
    {
        image: '/uploads/kashmir.jpg',
        title: 'Swat Valley Expedition',
        description: 'A journey through the lush valleys and ancient Buddhist sites of Swat.',
        price: '600',
        status: 'available',
        startDate: new Date('2026-08-20'),
        endDate: new Date('2026-08-30')
    },
    {
        image: '/uploads/northern.jfif',
        title: 'Hunza Valley Trek',
        description: 'Trek through the majestic Hunza Valley with its apricot orchards and historic forts.',
        price: '700',
        status: 'available',
        startDate: new Date('2026-09-05'),
        endDate: new Date('2026-09-15')
    }
];

const seedDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URL_PROD);
        console.log('Connected to database');

        // Clear existing tours
        await Tour.deleteMany({});
        console.log('Cleared existing tours');

        // Insert sample tours
        await Tour.insertMany(sampleTours);
        console.log('Sample tours inserted successfully');

        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();
