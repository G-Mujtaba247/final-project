import mongoose from "mongoose";

const bookingStatus = {
    pending: "pending",
    confirmed: "confirmed",
    processing: "processing",
    completed: "completed",
    cancelled: "cancelled"
}

const bookingSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true,
    },
    lastName: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
    },
    phone: {
        type: String,
        required: false,
    },
    tourId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Tour",
        required: false
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    tourName: {
        type: String,
        required: true
    },
    numberOfPeople: {
        type: Number,
        required: false,
        default: 1
    },
    message: {
        type: String,
        required: false,
    },
    price: {
        type: Number,
        required: false
    },
    bookingDate: {
        type: Date,
        required: false
    },
    status: {
        type: String,
        enum: Object.values(bookingStatus),
        default: bookingStatus.pending
    }
}, { timestamps: true });

const Booking = mongoose.model("Booking", bookingSchema);
export default Booking;
