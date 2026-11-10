import Booking from "../models/bookingModel.js";
import Tour from "../models/toursModel.js";
import mongoose from "mongoose";
import { sendEmail } from "../utils/sendEmail.js";

const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
}[character]));

const formatBookingDate = (date) => date ? `- Date: ${new Date(date).toLocaleDateString()}` : "";

const buildBookingRequestEmail = (booking) => {
    const bookingDate = booking.bookingDate ? new Date(booking.bookingDate).toLocaleDateString() : "Not specified";
    const content = `
    <div style="font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color:#111111; background:#f8fafc; padding:24px;">
      <div style="max-width:600px; margin:0 auto; background:#ffffff; border-radius:20px; overflow:hidden; box-shadow:0 20px 60px rgba(15, 23, 42, 0.08);">
        <div style="background:#047857; color:#ffffff; padding:28px 24px; text-align:center;">
          <h1 style="margin:0; font-size:28px; line-height:1.2;">Booking Request Received</h1>
          <p style="margin:12px auto 0; max-width:460px; font-size:16px; line-height:1.6; color:rgba(255,255,255,0.9);">Thank you for choosing Explore Pakistan. Your tour request is in progress and we will confirm the details shortly.</p>
        </div>
        <div style="padding:24px;">
          <p style="font-size:16px; line-height:1.7; margin:0 0 18px;">Hi ${escapeHtml(booking.firstName)},</p>
          <p style="font-size:16px; line-height:1.7; margin:0 0 24px;">We successfully received your booking request. Below are the details we recorded:</p>
          <div style="background:#f3f4f6; border-radius:14px; padding:20px; margin-bottom:24px;">
            <p style="font-size:15px; font-weight:700; margin:0 0 14px; color:#064e3b;">Booking details</p>
            <ul style="list-style:none; padding:0; margin:0; color:#0f172a; font-size:15px; line-height:1.8;">
              <li><strong>Tour</strong>: ${escapeHtml(booking.tourName)}</li>
              <li><strong>People</strong>: ${booking.numberOfPeople || 1}</li>
              <li><strong>Date</strong>: ${bookingDate}</li>
              ${booking.price ? `<li><strong>Price</strong>: PKR ${Number(booking.price).toLocaleString()}</li>` : ""}
            </ul>
          </div>
          <p style="font-size:16px; line-height:1.7; margin:0 0 24px;">If you have any questions before we follow up, reply to this email or contact us at <a href="mailto:${escapeHtml(process.env.EMAIL_USER)}" style="color:#047857; text-decoration:none;">${escapeHtml(process.env.EMAIL_USER)}</a>.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${escapeHtml(process.env.CLIENT_URL || 'https://tourism-omega-five.vercel.app')}" style="background: #047857; color: #ffffff; padding: 12px 25px; text-decoration: none; border-radius: 10px; font-weight: 600; display: inline-block;">Visit Our Website</a>
          </div>
          <p style="font-size:16px; line-height:1.7; margin:0;">Warm regards,<br/>Explore Pakistan Team</p>
        </div>
      </div>
    </div>`;
    return {
        subject: "Booking Request Received - Explore Pakistan",
        content
    };
};

const buildBookingStatusUpdateEmail = (booking, status) => {
    const s = String(status || "pending").toLowerCase();
    const niceStatus = s.charAt(0).toUpperCase() + s.slice(1);
    const statusMessage = {
        pending: "Your booking request is pending. We will review it and update you soon.",
        confirmed: "Great news! Your booking has been confirmed. We look forward to hosting you!",
        processing: "Your booking is being processed. We will update you soon!",
        completed: "Thank you for traveling with Explore Pakistan! We hope you had a wonderful experience.",
        cancelled: "Your booking has been cancelled. If you have any questions, please contact us."
    };

    const content = `
    <div style="font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color:#111111; background:#f8fafc; padding:24px;">
      <div style="max-width:600px; margin:0 auto; background:#ffffff; border-radius:20px; overflow:hidden; box-shadow:0 20px 60px rgba(15, 23, 42, 0.08);">
        <div style="background:#0f766e; color:#ffffff; padding:28px 24px; text-align:center;">
          <h1 style="margin:0; font-size:28px; line-height:1.2;">Booking Status Updated</h1>
          <p style="margin:12px auto 0; max-width:460px; font-size:16px; line-height:1.6; color:rgba(255,255,255,0.9);">Your booking status has changed. Please review the latest update below.</p>
        </div>
        <div style="padding:24px;">
          <p style="font-size:16px; line-height:1.7; margin:0 0 18px;">Dear ${escapeHtml(booking.firstName)},</p>
          <p style="font-size:16px; line-height:1.7; margin:0 0 24px;">Your booking for <strong>${escapeHtml(booking.tourName)}</strong> is now <strong>${escapeHtml(niceStatus)}</strong>.</p>
          <div style="background:#eef2ff; border-radius:14px; padding:20px; margin-bottom:24px;">
            <p style="font-size:15px; font-weight:700; margin:0 0 14px; color:#312e81;">Current status</p>
            <p style="margin:0; font-size:15px; line-height:1.8; color:#1e293b;">${statusMessage[s] || "We will keep you informed about your booking."}</p>
          </div>
          <p style="font-size:16px; line-height:1.7; margin:0 0 24px;">If you have questions, please reply to this email or contact us at <a href="mailto:${escapeHtml(process.env.EMAIL_USER)}" style="color:#0f766e; text-decoration:none;">${escapeHtml(process.env.EMAIL_USER)}</a>.</p>
          <p style="font-size:16px; line-height:1.7; margin:0;">Best regards,<br/>Explore Pakistan Team</p>
        </div>
      </div>
    </div>`;
    const subject = `Booking Update: Your tour booking is now ${niceStatus}`;
    return { subject, content };
};

// Create a new booking
export const createBooking = async (req, res) => {
    const booking = req.body || {};

    try {
        // Validate required fields
        if (
            typeof booking.firstName !== "string" || !booking.firstName.trim() ||
            typeof booking.lastName !== "string" || !booking.lastName.trim() ||
            typeof booking.email !== "string" || !booking.email.trim() ||
            !booking.tourId
        ) {
            return res.status(400).json({
                status: false,
                message: "First name, last name, email, and tour are required."
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(booking.email)) {
            return res.status(400).json({
                status: false,
                message: "Invalid email format."
            });
        }

        if (!mongoose.Types.ObjectId.isValid(booking.tourId)) {
            return res.status(400).json({ status: false, message: "A valid tour is required." });
        }

        const tour = await Tour.findById(booking.tourId);
        if (!tour || tour.status !== "available" || tour.endDate < new Date()) {
            return res.status(400).json({ status: false, message: "This tour is no longer available." });
        }

        const numberOfPeople = Number(booking.numberOfPeople ?? 1);
        if (!Number.isSafeInteger(numberOfPeople) || numberOfPeople < 1) {
            return res.status(400).json({ status: false, message: "Number of people must be a positive whole number." });
        }

        const price = Number(String(tour.price).replace(/[^\d.]/g, ""));
        if (!Number.isFinite(price) || price < 0) {
            return res.status(400).json({ status: false, message: "The tour price is invalid. Please contact support." });
        }

        const bookingDate = new Date(booking.bookingDate);
        if (Number.isNaN(bookingDate.getTime())) {
            return res.status(400).json({ status: false, message: "A valid booking date is required." });
        }
        if (bookingDate < tour.startDate || bookingDate > tour.endDate) {
            return res.status(400).json({ status: false, message: "Choose a date within the tour's scheduled dates." });
        }

        const response = await Booking.create({
            firstName: booking.firstName.trim(),
            lastName: booking.lastName.trim(),
            email: booking.email.trim().toLowerCase(),
            phone: booking.phone,
            tourId: tour._id,
            userId: req.user.userId,
            tourName: tour.title,
            numberOfPeople,
            message: booking.message,
            price: price * numberOfPeople,
            bookingDate,
            status: "pending"
        });

        if (response) {
            console.log(`[Booking] New booking created successfully: ${response._id}`);
            
            // Generate email content using the saved document
            const { subject, content } = buildBookingRequestEmail(response);

            // 1. Send confirmation email to CUSTOMER in background
            console.log(`[Booking] Dispatching customer confirmation email to: ${response.email}`);
            sendEmail(response.email, subject, content)
                .then(() => console.log(`[Booking] Customer confirmation email sent successfully to ${response.email}`))
                .catch(emailError => console.error("[Booking] CRITICAL: Customer email failed:", emailError.message));

            // 2. Notify ADMIN about new booking in background
            const adminEmail = process.env.EMAIL_USER;
            console.log(`[Booking] Dispatching admin notification email to: ${adminEmail}`);
            const adminContent = `
                <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
                    <h2 style="color: #047857;">New Tour Booking Received! 🎒</h2>
                    <p><strong>Tour:</strong> ${response.tourName}</p>
                    <p><strong>Customer:</strong> ${response.firstName} ${response.lastName}</p>
                    <p><strong>Email:</strong> ${response.email}</p>
                    <p><strong>Phone:</strong> ${response.phone || 'N/A'}</p>
                    <p><strong>Date:</strong> ${response.bookingDate ? new Date(response.bookingDate).toLocaleDateString() : 'N/A'}</p>
                    <p><strong>People:</strong> ${response.numberOfPeople || 1}</p>
                    <hr/>
                    <p>Review this booking in the admin portal.</p>
                </div>
            `;
            sendEmail(adminEmail, `New Booking: ${response.tourName} - ${response.firstName}`, adminContent)
                .then(() => console.log(`[Booking] Admin notification email sent successfully`))
                .catch(emailError => console.error("[Booking] CRITICAL: Admin notification failed:", emailError.message));

            return res.status(200).json({
                status: true,
                message: "Thank you for your booking! We will contact you shortly.",
                booking: response
            });
        } else {
            return res.status(500).json({
                status: false,
                message: "Failed to create booking. Please try again later!"
            });
        }
    } catch (error) {
        console.log("Error creating booking:", error.message);

        // Handle validation errors
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors)
                .map(err => err.message)
                .join(', ');
            return res.status(400).json({
                status: false,
                message: `Validation error: ${messages}`
            });
        }

        // Handle cast errors
        if (error.name === 'CastError') {
            return res.status(400).json({
                status: false,
                message: "Invalid data format."
            });
        }

        return res.status(500).json({
            status: false,
            message: "Network error! Could not process your booking. Please try again."
        });
    }
};

// Get all bookings (Admin)
export const getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({}).sort({ createdAt: -1 });

        return res.send({
            status: true,
            success: true,
            bookings,
            data: bookings,
            count: bookings.length,
            message: bookings.length === 0 ? "No bookings were found" : "Bookings fetched successfully"
        });
    } catch (error) {
        console.log("Error fetching bookings:", error);
        return res.send({ status: false, message: "Network error!" });
    }
};

// Update booking status (Admin)
export const updateBooking = async (req, res) => {
    const { bookingId, status } = req.body || {};
    const validStatuses = ["pending", "confirmed", "processing", "completed", "cancelled"];

    if (!mongoose.Types.ObjectId.isValid(bookingId) || !validStatuses.includes(status)) {
        return res.status(400).json({ status: false, message: "A valid booking ID and status are required." });
    }

    try {
        console.log(`[Booking] Attempting to update status. ID: ${bookingId}, Status: ${status}`);
        
        const bookingData = await Booking.findById(bookingId);
        if (!bookingData) {
            console.warn(`[Booking] ❌ Update failed: Booking with ID ${bookingId} not found.`);
            return res.send({ status: false, message: "Booking not found or maybe deleted" });
        }

        const updatedBooking = await Booking.findByIdAndUpdate(
            bookingId,
            { status: status },
            { new: true, runValidators: true }
        );

        if (updatedBooking) {
            // Send status update email to customer
            console.log(`[Booking] Status changed to "${status}" for booking ${bookingId}`);
            console.log(`[Booking] Customer email on record: "${updatedBooking.email}"`);
            console.log(`[Booking] Customer name: "${updatedBooking.firstName} ${updatedBooking.lastName}"`);

            if (!updatedBooking.email) {
                console.error("[Booking] ⚠️ No email found on booking document — cannot send status update email!");
            } else {
                // Generate email content using the updated document
                const { subject, content } = buildBookingStatusUpdateEmail(updatedBooking, status);

                console.log(`[Booking] Dispatching status update email to: ${updatedBooking.email} | Subject: ${subject}`);
                // Send status update email to customer in real-time
                const info = await sendEmail(updatedBooking.email, subject, content);
                if (info) {
                    console.log(`[Booking] ✅ Status update email sent successfully to ${updatedBooking.email}`);
                } else {
                    console.error(`[Booking] ⚠️ sendEmail returned null/void for ${updatedBooking.email} — please check server logs for credential errors`);
                }
            }

            return res.send({
                status: true,
                message: "Booking status has been updated!",
                booking: updatedBooking
            });
        } else {
            return res.send({ status: false, message: "Failed to update booking status" });
        }
    } catch (error) {
        console.error("Error updating booking:", error);
        return res.status(500).json({ status: false, message: "Unable to update booking status." });
    }
};

// Delete booking (Admin)
export const deleteBooking = async (req, res) => {
    const { bookingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
        return res.status(400).json({ status: false, message: "A valid booking ID is required." });
    }

    try {
        const booking = await Booking.findByIdAndDelete({ _id: bookingId });

        if (!booking) {
            return res.send({ status: false, message: "Booking not found or already deleted" });
        }

        return res.send({
            status: true,
            message: "Booking has been deleted successfully"
        });
    } catch (error) {
        console.log("Error deleting booking:", error);
        return res.status(500).json({ status: false, message: "Unable to delete booking." });
    }
};

// Return only bookings belonging to the authenticated user.
export const getUserBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ userId: req.user.userId }).sort({ createdAt: -1 });

        res.status(200).json({
            status: true,
            success: true,
            count: bookings.length,
            data: bookings,
            bookings
        });
    } catch (error) {
        console.error("Failed to fetch user bookings:", error);
        res.status(500).json({
            status: false,
            success: false,
            message: "Unable to fetch bookings right now."
        });
    }
};
