import express from 'express';
import { settingsDetail, settings, settingsPage } from '../controllers/settingsController.js';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';

const settingsRouter = express.Router();

settingsRouter.get('/website/settings', settingsPage);

settingsRouter.get('/settings', authMiddleware, adminMiddleware, settingsDetail);
settingsRouter.post('/settings/create', authMiddleware, adminMiddleware, settings);
settingsRouter.patch('/settings/update/:id', authMiddleware, adminMiddleware, settings);

export default settingsRouter;
