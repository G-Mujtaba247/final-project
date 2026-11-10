import Settings from "../models/settingsModel.js";

export const settingsDetail = async (req, res) => {
    try {
        const settings = await Settings.find({}).sort({ createdAt: -1 });
        return res.send({ status: true, message: "Settings fetched", settings })
    } catch (error) {
        console.log("Error: ", error);
        return res.send({ status: false, message: "Error fetching settings" })
    }
}

export const settings = async (req, res) => {
    const { id } = req.params;
    const { appname, applogo, copyrighttext, sociallinks } = req.body;

    try {
        if (id) {
            const existingSettings = await Settings.findById({ _id: id });
            if (existingSettings) {
                const updatedSettings = await Settings.findByIdAndUpdate(
                    { _id: id },
                    { appname, applogo, copyrighttext, sociallinks },
                    { new: true }
                );
                if (updatedSettings) {
                    return res.send({ status: true, message: "Settings updated successfully", updatedSettings });
                } else {
                    return res.send({ status: false, message: "Settings not found" });
                }
            }
        }

        // new entry
        if (!appname || !copyrighttext) {
            return res.send({ status: false, message: "App name and copyright text are required" });
        }

        const newSettings = await Settings.create({ appname, applogo, copyrighttext, sociallinks });

        if (newSettings) {
            return res.send({ status: true, message: "Settings created successfully", newSettings });
        } else {
            return res.send({ status: false, message: "Failed to create settings" });
        }
    } catch (error) {
        console.log("Error: ", error);
        return res.send({ status: false, message: "Error saving settings" })
    }
}

// website related controllers fn()
export const settingsPage = async (req, res) => {
    try {
        const settings = await Settings.find({}).sort({ createdAt: -1 });
        return res.send({ status: true, message: "Settings page fetched", settings })
    } catch (error) {
        console.log("Error: ", error);
        return res.send({ status: false, message: "Error fetching settings page" })
    }
}
