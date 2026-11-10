import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import { connectDB } from './config/db.js';
import toursRoute from './routes/toursRoute.js';
import userRoute from './routes/userRoute.js';
import verifyUserRequest from './routes/verifyUserRequest.js';
import bookingRoute from './routes/bookingRoute.js';
import webpageRouter from './routes/webpageRoutes.js';
import contactRouter from './routes/contactRoute.js';
import aboutRouter from './routes/aboutRoute.js';
import settingsRouter from './routes/settingsRoute.js';
import googleAuthRoute from './routes/googleAuthRoute.js';
import passport from './config/passport.js';

dotenv.config();

const app = express();

// Security Middlewares
app.use(helmet({ crossOriginResourcePolicy: false }));

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again after 15 minutes'
});
app.use(limiter);

// Body parser with increased limits for image uploads
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cors());
app.use('/uploads', express.static('uploads'));
app.use(passport.initialize());

const PORT = process.env.PORT || 5000;
const PREFIX = '/api/v1';


app.get('/', (req, res) => {
    res.send("Hello from server")
});


app.use(PREFIX, userRoute)
app.use(PREFIX, verifyUserRequest)
app.use(PREFIX, toursRoute)
app.use(PREFIX, bookingRoute)
app.use(PREFIX, webpageRouter)
app.use(PREFIX, contactRouter)
app.use(PREFIX, aboutRouter)
app.use(PREFIX, settingsRouter)
app.use(PREFIX, googleAuthRoute)

console.log('✅ All routes registered successfully');

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        status: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        status: false,
        message: 'Route not found'
    });
});

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server is running at http://localhost:${PORT}`)
    });
}).catch((err) => {
    console.error('Database connection failed:', err);
    process.exit(1);
});