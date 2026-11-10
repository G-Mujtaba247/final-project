import About from "../models/aboutModel.js";

export const aboutDetail = async (req, res) => {
    try {
        const about = await About.find({}).sort({ createdAt: -1 });
        return res.send({ status: true, message: "About Us fetched", about })
    } catch (error) {
        console.log("Error: ", error);
        return res.send({ status: false, message: "Error fetching About Us" })
    }
}

export const about = async (req, res) => {
    const { id } = req.params;
    const aboutData = req.body;

    try {
        if (id) {
            const existingAbout = await About.findById({ _id: id });
            if (existingAbout) {
                const updatedAbout = await About.findByIdAndUpdate(
                    { _id: id },
                    aboutData,
                    { new: true }
                );
                if (updatedAbout) {
                    return res.send({ status: true, message: "About Us updated successfully", updatedAbout });
                } else {
                    return res.send({ status: false, message: "About Us not found" });
                }
            }
        }

        // new entry
        if (!aboutData.mission || !aboutData.vision || !aboutData.file) {
            return res.send({ status: false, message: "Mission, vision and file are required" });
        }

        const newAbout = await About.create(aboutData);

        if (newAbout) {
            return res.send({ status: true, message: "About Us created successfully", newAbout });
        } else {
            return res.send({ status: false, message: "Failed to save About Us" });
        }
    } catch (error) {
        console.log("Error: ", error);
        return res.send({ status: false, message: "Error saving About Us" })
    }
}

// website related controllers fn()
export const aboutPage = async (req, res) => {
    try {
        const about = await About.find({}).sort({ createdAt: -1 });
        return res.send({ status: true, message: "About Us page fetched", about })
    } catch (error) {
        console.log("Error: ", error);
        return res.send({ status: false, message: "Error fetching About Us page" })
    }
}
