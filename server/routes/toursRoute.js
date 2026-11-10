import express from 'express'
import {upload} from '../controllers/toursImageController.js';
import { createTours, deleteTours, detailTour, getAllTours, updateTour, websiteTours } from '../controllers/toursController.js';
import { authMiddleware, adminMiddleware } from '../middlewares/authMiddleware.js';

const toursRoute = express.Router();

toursRoute.get('/tours', authMiddleware, adminMiddleware, getAllTours)
toursRoute.post(
  "/tours/create",
  authMiddleware,
  adminMiddleware,
  upload.single("image"),
  createTours
);
toursRoute.get('/tours/:id', authMiddleware, adminMiddleware, detailTour)
toursRoute.delete('/tours/delete/:id', authMiddleware, adminMiddleware, deleteTours)
toursRoute.patch('/tours/update/:id', authMiddleware, adminMiddleware, upload.single("image"), updateTour)
toursRoute.get('/website/tours', websiteTours)
toursRoute.get('/', (req, res) => {
    res.send('Welcome to Tours Route')
})

export default toursRoute;