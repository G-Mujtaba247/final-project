import express from 'express';
import { websitePages, websitePageDetails, createWebpages, deleteWebpage, detailWebpage, listWebpages, updateWebpage } from '../controllers/webpageController.js';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';

const webpageRouter = express.Router();

webpageRouter.get('/website/webpages', websitePages);
webpageRouter.get('/website/webpage/:slug', websitePageDetails);

webpageRouter.get('/webpages', authMiddleware, adminMiddleware, listWebpages);
webpageRouter.post('/webpages/create', authMiddleware, adminMiddleware, createWebpages);
webpageRouter.get('/webpages/:id', authMiddleware, adminMiddleware, detailWebpage);
webpageRouter.patch('/webpages/update/:id', authMiddleware, adminMiddleware, updateWebpage);
webpageRouter.delete('/webpages/delete/:id', authMiddleware, adminMiddleware, deleteWebpage);

export default webpageRouter;
