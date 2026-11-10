import bcrypt from "bcryptjs";
import validator from 'validator';
import jwt from 'jsonwebtoken'
import User from "../models/userModel.js";
import { sendEmail } from "../utils/sendEmail.js";
import { generateOTP } from "../utils/generateOTP.js";

const isValidRegistration = ({ name, email, password }) =>
    typeof name === "string" && name.trim().length > 0 &&
    validator.isEmail(typeof email === "string" ? email : "") &&
    typeof password === "string" && password.length >= 8;
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
}[character]));

export const register = async (req, res) => {
    const { name, email, password } = req.body || {};

    if (!isValidRegistration({ name, email, password })) {
        return res.status(400).send({ status: false, code: 400, message: "Enter a valid name and email, and a password of at least 8 characters." })
    }

    try {
        const normalizedEmail = email.trim().toLowerCase();
        // check if email is exist
        let user = await User.findOne({ email: normalizedEmail });
        if (user) {
            return res.status(409).send({ status: false, code: 409, message: "This email is already in use" })
        }

        // hash password (encrypted password)
        const salt = await bcrypt.genSalt(10);
        const myHashPassword = await bcrypt.hash(password, salt);

        // new user OJB
        user = new User({
            name: name.trim(),
            email: normalizedEmail,
            password: myHashPassword
        });
        const result = await User.create(user);

        if (result) {
            // Send welcome email to user in background
            const welcomeContent = `
                <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 16px;">
                    <div style="background: #059669; color: white; padding: 24px; border-radius: 12px; text-align: center; margin-bottom: 24px;">
                        <h1 style="margin: 0; font-size: 24px;">Welcome to Explore Pakistan! ⛰️</h1>
                    </div>
                    <p style="font-size: 16px; color: #1e293b;">Hi <strong>${escapeHtml(name)}</strong>,</p>
                    <p style="font-size: 16px; color: #475569; line-height: 1.6;">Welcome to our travel community! We're excited to help you explore the breathtaking landscapes and rich culture of Pakistan.</p>
                    <p style="font-size: 16px; color: #475569; line-height: 1.6;">You can now book tours, manage your reservations, and plan your next big adventure through our platform.</p>
                    <div style="text-align: center; margin: 32px 0;">
                        <a href="${escapeHtml(process.env.CLIENT_URL || 'https://tourism-omega-five.vercel.app')}/tours" style="background: #059669; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">Explore Tours</a>
                    </div>
                    <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
                    <p style="font-size: 14px; color: #64748b; text-align: center;">Best regards,<br/>The Explore Pakistan Team</p>
                </div>
            `;
            sendEmail(normalizedEmail, "Welcome to Explore Pakistan family! ✨", welcomeContent)
                .catch(err => console.error("[Auth] Welcome email failed:", err.message));

            // Notify Admin in background
            const adminContent = `<h2>New User Registration</h2><p>Name: ${escapeHtml(name)}</p><p>Email: ${escapeHtml(normalizedEmail)}</p>`;
            sendEmail(process.env.EMAIL_USER, "New User Signed Up! 👤", adminContent)
                .catch(err => console.error("[Auth] Admin signup notification failed:", err.message));

            const safeUser = {
                _id: result._id,
                name: result.name,
                email: result.email,
                role: result.role,
                isVerified: result.isVerified,
                googleId: result.googleId,
            };

            return res.send({ status: true, code: 200, message: "User registration successful", user: safeUser })
        } else {
            return res.send({ status: false, message: "Registration failed" })
        }

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ status: false, code: 409, message: "This email is already in use." });
        }
        console.error("Registration failed:", error);
        return res.status(500).json({ status: false, code: 500, message: "Unable to register right now." });
    }
}

export const registerAdmin = async (req, res) => {
    const { name, email, password, adminSignupKey } = req.body || {};
    const configuredKey = process.env.ADMIN_SIGNUP_KEY;

    if (!configuredKey || typeof adminSignupKey !== "string" || adminSignupKey !== configuredKey) {
        return res.status(403).json({ status: false, message: "Administrator setup key is invalid or not configured." });
    }

    if (!isValidRegistration({ name, email, password })) {
        return res.status(400).json({ status: false, message: "Enter a valid name and email, and a password of at least 8 characters." });
    }

    try {
        const normalizedEmail = email.trim().toLowerCase();
        if (await User.exists({ email: normalizedEmail })) {
            return res.status(409).json({ status: false, message: "This email is already in use." });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: passwordHash,
            role: "admin"
        });

        return res.status(201).json({
            status: true,
            message: "Administrator account created. You can now sign in.",
            user: { _id: user._id, name: user.name, email: user.email, role: user.role }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ status: false, message: "This email is already in use." });
        }
        console.error("Administrator registration failed:", error);
        return res.status(500).json({ status: false, message: "Unable to create administrator account." });
    }
};

export const login = async (req, res, next) => {
    const { email, password } = req.body || {};

    if (!validator.isEmail(typeof email === "string" ? email : "") || typeof password !== "string") {
        return res.status(400).send({ status: false, code: 400, message: "Enter a valid email and password." })
    }

    try {
        console.log('Finding user in database');
        // check if email is exist
        let user = await User.findOne({ email: email.trim().toLowerCase() });
        if (!user) {
            console.log('User not found');
            return res.send({ status: false, code: 404, message: "User not found with this email" })
        }

        console.log('User found, comparing password');
        // compare password (encrypted password)
        const isMatched = await bcrypt.compare(password, user.password)
        if (!isMatched) {
            console.log('Password did not match');
            return res.send({ status: false, code: 402, message: "Password didn't matched" })
        }

        console.log('Password matched, generating token');
        const userToken = jwt.sign({
            userId: user?._id,
            userEmail: user?.email
        }, process.env.JWT_SECRET, { expiresIn: '7d' })

        console.log('Token generated, sending email');
        if (userToken) {
            const content = `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
                    <h2 style="color: #333;">Login Notification</h2>
                    <p>User <strong>${escapeHtml(email)}</strong> has successfully logged in.</p>
                    <p>Login time: ${new Date().toLocaleString()}</p>
                    <p>Best regards,<br/>Explore Pakistan System</p>
                </div>
            `;
            // Don't await email, let it send in background to speed up login
            sendEmail(process.env.EMAIL_USER, "Login Successful! ✨🎉", content)
                .then(() => console.log('[Auth] Login notification sent'))
                .catch(emailError => console.error("[Auth] Login notification failed:", emailError?.message || emailError));

            console.log('Returning success');
            return res.send({
                status: true,
                code: 200,
                message: "User loggedin successful",
                userToken,
                user: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            })
        } else {
            console.log('Token generation failed');
            return res.send({ status: false, message: "Logging failed" })
        }

    } catch (error) {
        console.error('Login failed:', error);
        return res.status(500).json({ status: false, message: "Unable to log in right now." })
    }
}

export const sendOTP = async (req, res) => {
    const { email } = req.body || {};
    if (!email) return res.send({ status: false, message: "Email is not provided" })

    try {
        const user = await User.findOne({ email: String(email).trim().toLowerCase() })
        if (!user) return res.send({ status: false, code: 404, message: "User not found" });

        let otp = generateOTP();

        const content = `
        <div style="font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color:#111111; background:#f8fafc; padding:24px;">
          <div style="max-width:600px; margin:0 auto; background:#ffffff; border-radius:18px; overflow:hidden; box-shadow:0 20px 60px rgba(15, 23, 42, 0.08);">
            <div style="background:#1d4ed8; color:#ffffff; padding:28px 24px; text-align:center;">
              <h1 style="margin:0; font-size:26px; line-height:1.2;">Your One-Time Password</h1>
            </div>
            <div style="padding:24px;">
              <p style="margin:0 0 18px; font-size:16px; line-height:1.7;">Hi ${user.name},</p>
              <p style="margin:0 0 24px; font-size:16px; line-height:1.7; color:#475569;">Use the code below to verify your identity and reset your password. The code is valid for 15 minutes.</p>
              <div style="display:inline-block; padding:18px 26px; border-radius:14px; background:#eff6ff; color:#1d4ed8; font-size:26px; letter-spacing:0.2em; font-weight:700; margin-bottom:24px;">${otp}</div>
              <p style="margin:0 0 18px; font-size:15px; line-height:1.7; color:#475569;">If you did not request this code, please ignore this email or contact support at <a href="mailto:${escapeHtml(process.env.EMAIL_USER)}" style="color:#1d4ed8; text-decoration:none;">${escapeHtml(process.env.EMAIL_USER)}</a>.</p>
            </div>
          </div>
        </div>`;

        // Send OTP in background to improve response speed
        sendEmail(user.email, "OTP for Reset Password", content)
            .catch(emailError => console.error("[Auth] OTP email failed:", emailError?.message || emailError));

        user.otp = otp;
        user.otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
        user.otpVerified = false;
        user.otpVerifiedAt = null;
        await user.save();

        return res.send({ status: true, code: 200, message: "OTP has been sent to your email" })

    } catch (error) {
        console.error("Failed to send password reset OTP:", error);
        return res.status(500).json({ status: false, message: "Unable to send OTP right now." });
    }
}

export const verifyOTP = async (req, res) => {
    const { email, otp } = req.body || {};

    if (!otp) return res.send({ status: false, message: "OTP is not provided" })
    try {
        const user = await User.findOne({ email: typeof email === "string" ? email.trim().toLowerCase() : "" })
        if (!user) return res.send({ status: false, message: "User not found" });

        if (!user.otp || !user.otpExpiresAt || user.otpExpiresAt <= new Date() || String(otp) !== user.otp) {
            return res.status(400).send({ status: false, message: "OTP is invalid or expired" });
        }

        user.otp = null;
        user.otpExpiresAt = null;
        user.otpVerified = true;
        user.otpVerifiedAt = new Date();
        await user.save();
        return res.send({ status: true, message: "Verified successful" })

    } catch (error) {
        console.error("Failed to verify password reset OTP:", error);
        return res.status(500).json({ status: false, message: "Unable to verify OTP right now." });
    }

}

export const resetPassword = async (req, res) => {
    const { email, newPassword } = req.body || {};

    if (!validator.isEmail(typeof email === "string" ? email : "") || typeof newPassword !== "string" || newPassword.length < 8) {
        return res.status(400).json({ status: false, message: "Enter a valid email and a password of at least 8 characters." });
    }

    try {
        let user = await User.findOne({ email: email.trim().toLowerCase() });
        if (!user) {
            return res.status(404).send({ status: false, code: 404, message: "User not found with this email" })
        }
        if (!user.otpVerified || !user.otpVerifiedAt || Date.now() - user.otpVerifiedAt.getTime() > 10 * 60 * 1000) {
            return res.status(403).json({ status: false, message: "Verify the emailed OTP before resetting your password." });
        }

        // hash password (encrypted password)
        const salt = await bcrypt.genSalt(10);
        const myHashPassword = await bcrypt.hash(newPassword, salt);

        // new password
        user.password = myHashPassword;
        user.otpVerified = false;
        user.otpVerifiedAt = null;
        user.otp = null;
        user.otpExpiresAt = null;
        const ok = await user.save();

        if (ok) {
            const safeUser = {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified,
                googleId: user.googleId,
            };
            return res.send({ status: true, code: 200, message: "Password reset was successful", user: safeUser })
        } else {
            return res.send({ status: false, message: "Failed to reset password" })
        }

    } catch (error) {
        console.error("Password reset failed:", error);
        return res.status(500).json({ status: false, code: 500, message: "Unable to reset password right now." })
    }
}

export const updateProfile = async (req, res) => {
    const { name, email } = req.body || {};
    const userId = req.user?.userId;

    if (!userId) {
        return res.status(401).send({ status: false, message: "Unauthorized request" });
    }
    if (typeof name !== "string" || !name.trim() || typeof email !== "string" || !validator.isEmail(email)) {
        return res.status(400).json({ status: false, message: "A valid name and email are required." });
    }

    try {
        const user = await User.findById(userId);
        if (!user) {
            return res.send({ status: false, message: "User not found" });
        }

        const normalizedEmail = email.trim().toLowerCase();
        if (normalizedEmail !== user.email) {
            const emailExists = await User.findOne({ email: normalizedEmail });
            if (emailExists) {
                return res.status(409).send({ status: false, message: "Email is already taken" });
            }
            user.email = normalizedEmail;
        }

        user.name = name.trim();

        await user.save();

        const safeUser = {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            isVerified: user.isVerified,
            googleId: user.googleId,
        };

        return res.send({ status: true, message: "Profile updated successfully", user: safeUser });
    } catch (error) {
        console.error("Error updating profile:", error);
        return res.status(500).json({ status: false, message: "Unable to update profile right now." });
    }
}