import express from 'express';
import { getContactDetail, createOrUpdateContact, getContactForWebsite, submitContactForm } from '../controllers/contactController.js';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';

const contactRouter = express.Router();

// Admin routes
contactRouter.get('/contact', authMiddleware, adminMiddleware, getContactDetail);
contactRouter.post('/contact/create', authMiddleware, adminMiddleware, createOrUpdateContact);
contactRouter.patch('/contact/update/:id', authMiddleware, adminMiddleware, createOrUpdateContact);

// Website route - for user-facing contact page
contactRouter.get('/website/contact', getContactForWebsite);
contactRouter.post('/website/contact/submit', submitContactForm);

export default contactRouter;
