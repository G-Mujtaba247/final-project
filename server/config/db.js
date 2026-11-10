import mongoose from "mongoose";

export const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGODB_URL_PROD || process.env.MONGODB_URL || process.env.MONGO_URL;
        if (!mongoURI) {
            throw new Error("MongoDB connection string is not configured.");
        }
        const db = await mongoose.connect(mongoURI, {
            serverSelectionTimeoutMS: 5000,
        });
        if (db) {
            console.log("Database connected: " + db.connection.host)
        } else {
            console.log("Err: Database isn't connected");
        }
    } catch (err) {
        console.error("❌ Database connection failed: " + err);
        throw err; // Let server.js handle the exit
    }
}