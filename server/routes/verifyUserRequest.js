import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const verifyUserRequest = express.Router();

verifyUserRequest.get("/user/verify", authMiddleware, (req, res) => {
  res.status(200).json({ status: true, user: req.user });
});

export default verifyUserRequest;
