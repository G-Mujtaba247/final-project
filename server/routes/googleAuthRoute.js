import express from 'express';
import passport from '../config/passport.js';
import jwt from 'jsonwebtoken';

const googleAuthRoute = express.Router();

// Step 1: Redirect user to Google OAuth consent screen
googleAuthRoute.get(
    '/auth/google',
    passport.authenticate('google', { scope: ['profile', 'email'], session: false })
);

// Step 2: Google redirects back here after user grants permission
googleAuthRoute.get(
    '/auth/google/callback',
    passport.authenticate('google', { session: false, failureRedirect: `${process.env.CLIENT_URL || 'http://localhost:5173'}/login?error=google_failed` }),
    (req, res) => {
        const user = req.user;

        // Sign a JWT just like the regular login flow
        const userToken = jwt.sign(
            {
                userId: user._id,
                userEmail: user.email,
            },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        const userPayload = encodeURIComponent(
            JSON.stringify({
                _id: user._id,
                name: user.name,
                email: user.email,
            })
        );

        // Redirect to frontend with token and user data in query params
        const clientURL = process.env.CLIENT_URL || 'http://localhost:5173';
        res.redirect(`${clientURL}/login?token=${userToken}&user=${userPayload}`);
    }
);

export default googleAuthRoute;
