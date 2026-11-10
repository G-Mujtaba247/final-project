import express from 'express';
import { aboutDetail, about, aboutPage } from '../controllers/aboutController.js';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';

const aboutRouter = express.Router();

aboutRouter.get('/website/about', aboutPage);

aboutRouter.get('/about-details', authMiddleware, adminMiddleware, aboutDetail);
aboutRouter.post('/about/create', authMiddleware, adminMiddleware, about);
aboutRouter.patch('/about/update/:id', authMiddleware, adminMiddleware, about);

export default aboutRouter;
