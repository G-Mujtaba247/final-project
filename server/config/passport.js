import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import dotenv from 'dotenv';
import User from '../models/userModel.js';

dotenv.config();

passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: `${process.env.SERVER_URL || 'http://localhost:5000'}/api/v1/auth/google/callback`,
        },
        async (accessToken, refreshToken, profile, done) => {
            try {
                const email = profile.emails?.[0]?.value;
                const name = profile.displayName;
                const googleId = profile.id;

                // Try to find by googleId first, then by email
                let user = await User.findOne({ googleId });

                if (!user && email) {
                    // Check if an account with this email already exists (email/password user)
                    user = await User.findOne({ email });
                    if (user) {
                        // Link google account to existing user
                        user.googleId = googleId;
                        await user.save();
                    }
                }

                if (!user) {
                    // Create new user
                    user = await User.create({
                        name,
                        email,
                        googleId,
                        password: null,
                        isVerified: true,
                    });
                }

                return done(null, user);
            } catch (err) {
                return done(err, null);
            }
        }
    )
);

export default passport;
