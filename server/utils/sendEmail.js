import nodemailer from 'nodemailer';

// Create a singleton transporter to avoid re-creating it for every email
let transporter = null;

const createTransporter = () => {
    return nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 587,
        secure: false, // true for 465, false for other ports
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
        tls: {
            rejectUnauthorized: false,
        },
        // Optimize for speed
        pool: true,
        maxConnections: 5,
        maxMessages: 100
    });
};

export const sendEmail = async (userEmail, subject, content) => {
    try {
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            console.warn("Email credentials are not configured in environment variables.");
            return null;
        }

        if (!transporter) {
            transporter = createTransporter();
        }

        const mailOptions = {
            from: `"Explore Pakistan" <${process.env.EMAIL_USER}>`,
            to: userEmail,
            subject: subject,
            html: content,
        };

        console.log(`[Email] Attempting to send email to: ${userEmail}`);
        const info = await transporter.sendMail(mailOptions);
        console.log(`[Email] SUCCESS: Sent to ${userEmail}. MessageId: ${info.messageId}`);
        return info;
    } catch (error) {
        console.error(`[Email] ERROR: Failed to send to ${userEmail}:`, error);
        
        // Detailed error context for Render logs
        if (error.code === 'EAUTH') {
            console.error('[Email] Authentication failed. Check EMAIL_USER and EMAIL_PASS (App Password) in Render Dashboard.');
        }
        
        // Reset transporter if it's a connection or authentication issue to allow retry with fresh config
        if (error.code === 'ECONNECTION' || error.code === 'ETIMEDOUT' || error.code === 'EAUTH') {
            console.log(`[Email] Resetting transporter due to error code: ${error.code}`);
            transporter = null;
        }
        return null;
    }
};