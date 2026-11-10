import mongoose from "mongoose";

const contactSchema = new mongoose.Schema({
    phone: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
    },
    address: {
        type: String,
        required: true,
    },
    map: {
        type: String,
        required: false,
    },
    faqs: {
        type: Array,
        required: false,
    }
}, { timestamps: true });

const Contact = mongoose.model("Contact", contactSchema);
export default Contact;
