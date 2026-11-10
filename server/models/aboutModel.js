import mongoose from "mongoose";

const aboutSchema = new mongoose.Schema({
    mission: {
        type: String,
        required: true,
    },
    vision: {
        type: String,
        required: true,
    },
    file: {
        type: String,
        required: true
    },
    features: {
        type: Array,
        required: false,
    }
}, { timestamps: true });

const About = mongoose.model("About", aboutSchema);
export default About;
