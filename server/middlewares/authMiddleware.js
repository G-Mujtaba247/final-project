import jwt from 'jsonwebtoken'
import User from '../models/userModel.js';

export const authMiddleware = async (req, res, next) => {
    const userToken = req.headers.authorization;

    if (!userToken || !userToken.startsWith("Bearer ")) {
        return res.status(401).json({ status: false, code: 401, message: "Unauthorized!" });
    }

    try {
        const token = userToken.slice(7);
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        return next();
    } catch (error) {
        return res.status(401).json({ status: false, code: 401, message: "Invalid or expired token" });
    }
}

export const adminMiddleware = async (req, res, next) => {
    try {
        const user = await User.findById(req.user?.userId).select("role");
        if (!user || user.role !== "admin") {
            return res.status(403).json({ status: false, code: 403, message: "Administrator access required" });
        }
        req.admin = user;
        return next();
    } catch (error) {
        return res.status(500).json({ status: false, code: 500, message: "Unable to verify administrator access" });
    }
}