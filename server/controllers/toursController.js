import Tour from "../models/toursModel.js";

export const getAllTours = async (req, res) => {
  const authUser = req.user;
  const tours = await Tour.find({}).sort({ updatedAt: -1 });
  return res.send({ status: true, user: authUser, tours });
};

// Website tours - public endpoint
export const websiteTours = async (req, res) => {
  try {
    const tours = await Tour.find({
      $or: [
        { status: "recent" },
        { status: "available", endDate: { $gte: new Date() } }
      ]
    }).sort({ updatedAt: -1 });
    return res.send({ status: true, message: "Tours fetched", tours });
  } catch (error) {
    console.log("Error fetching website tours:", error);
    return res.send({ status: false, message: "Error fetching tours" });
  }
};

export const createTours = async (req, res) => {
  const tours = req.body || {};
  if (
    !req.file ||
    typeof tours.title !== "string" || !tours.title.trim() ||
    typeof tours.description !== "string" || !tours.description.trim() ||
    !tours.price || !tours.startDate || !tours.endDate
  ) {
    return res.status(400).send({ status: false, message: "Title, description, price, image, start date, and end date are required." });
  }
  const price = Number(String(tours.price).replace(/[^\d.]/g, ""));
  if (!Number.isFinite(price) || price <= 0) {
    return res.status(400).send({ status: false, message: "Price must be a positive number." });
  }
  tours.price = String(price);
  if (new Date(tours.endDate) < new Date(tours.startDate)) {
    return res.status(400).send({ status: false, message: "End date must be on or after the start date." });
  }

  tours.image = `/uploads/${req.file.filename}`; // e.g., '/uploads/timestamp-filename.jpg'

  try {
    const result = await Tour.create(tours);
    return res.status(201).send({ status: true, message: "Tour added successfully", tour: result });
  } catch (error) {
    console.error("Failed to create tour:", error);
    return res.status(error.name === "ValidationError" || error.name === "CastError" ? 400 : 500)
      .send({ status: false, message: error.name === "ValidationError" ? error.message : "Unable to create tour." });
  }
};

export const deleteTours = async (req, res) => {
  const id = req.params.id
  if (id) {
    try {
      const ok = await Tour.findByIdAndDelete(id);
      if (ok) {
        return res.send({ status: true, message: "Tour deleted successfully" })
      } else {
        return res.status(404).send({ status: false, message: "Tour not found." })
      }
    } catch (error) {
      console.error("Failed to delete tour:", error);
      return res.status(400).send({ status: false, message: "Invalid tour ID." });
    }
  } else {
    return res.status(400).send({ status: false, message: "Tour ID is required." })
  }
};

export const detailTour = async (req, res) => {
  const id = req.params.id;

  try {
    const tour = await Tour.findById(id);
    if (tour) {
      return res.send({ status: true, tour });
    } else {
      return res.status(404).send({ status: false, message: "Tour not found" });
    }
  } catch (error) {
    console.error("Failed to fetch tour:", error);
    return res.status(400).send({ status: false, message: "Invalid tour ID." });
  }
};

export const updateTour = async (req, res) => {
  const id = req.params.id
  const note = req.body || {}

  if (note.price !== undefined) {
    const price = Number(String(note.price).replace(/[^\d.]/g, ""));
    if (!Number.isFinite(price) || price <= 0) {
      return res.status(400).send({ status: false, message: "Price must be a positive number." });
    }
    note.price = String(price);
  }
  if (note.startDate && note.endDate && new Date(note.endDate) < new Date(note.startDate)) {
    return res.status(400).send({ status: false, message: "End date must be on or after the start date." });
  }

  if (req.file) {
    note.image = `/uploads/${req.file.filename}`; // e.g., '/uploads/timestamp-filename.jpg'
  }

  try {
    const ok = await Tour.findByIdAndUpdate(id, note, { new: true, runValidators: true });
    if (ok) {
      return res.send({ status: true, message: "Tour updated successfully", tour: ok });
    } else {
      return res.status(404).send({ status: false, message: "Tour not found." });
    }
  } catch (error) {
    console.error("Failed to update tour:", error);
    return res.status(error.name === "ValidationError" || error.name === "CastError" ? 400 : 500)
      .send({ status: false, message: error.name === "ValidationError" ? error.message : "Unable to update tour." });
  }
}