import express from 'express';
import {
    createBooking,
    getAllBookings,
    getUserBookings,
    updateBooking,
    deleteBooking
} from '../controllers/bookingController.js';

import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Authenticated users can create bookings.
router.post('/booking', authMiddleware, createBooking);

// Admin routes - manage bookings (Protected)
router.get('/bookings', authMiddleware, adminMiddleware, getAllBookings);
router.patch('/booking/update', authMiddleware, adminMiddleware, updateBooking);
router.delete('/booking/delete/:bookingId', authMiddleware, adminMiddleware, deleteBooking);

// User route - get user's bookings (Protected)
router.get('/booking/user/:id', authMiddleware, getUserBookings);

export default router;
