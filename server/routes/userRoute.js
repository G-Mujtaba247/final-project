import express from 'express';
import { login, register, registerAdmin, resetPassword, sendOTP, verifyOTP, updateProfile } from '../controllers/userController.js';
import User from '../models/userModel.js';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';

const userRoute = express.Router();

userRoute.post('/user/register', register)
userRoute.post('/user/admin/register', registerAdmin)
userRoute.post('/user/login', login)

// users
userRoute.get("/users", authMiddleware, adminMiddleware, async (req, res, next) => {
    try {
        const users = await User.find({}).select("-password -otp -otpExpiresAt -otpVerified -otpVerifiedAt");
        return res.send({ status: true, users });
    } catch (error) {
        return next(error);
    }
})
// ---------
userRoute.post('/user/send-otp', sendOTP);
userRoute.post('/user/verify-otp', verifyOTP);
userRoute.post('/user/reset-password', resetPassword);

// Profile
userRoute.patch('/user/profile', authMiddleware, updateProfile);

export default userRoute;