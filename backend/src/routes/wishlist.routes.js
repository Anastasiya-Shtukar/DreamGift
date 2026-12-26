import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import {
  getMyWishlist,
  createWishlistItem,
  updateWishlistItem,
  deleteWishlistItem,
} from "../controllers/wishlist.controller.js";
import { uploadImage } from "../middleware/uploadImage.js";
import multer from "multer";
import {
  updateWishlistVisibility,
  getPublicWishlist,
  getWishlistByToken,
} from "../controllers/wishlistSharing.controller.js";

import { reserveGift, cancelReservation } from "../controllers/reservations.controller.js";

const router = Router();

// Do not cache personalized wishlist responses
router.use((req, res, next) => {
  res.setHeader("Cache-Control", "private, no-store");
  next();
});

// Public routes
router.get("/public/:username", getPublicWishlist);
router.get("/shared/:token", getWishlistByToken);

// Protected routes
router.use(requireAuth);

router.get("/", getMyWishlist);

router.patch("/visibility", updateWishlistVisibility);

router.post("/items", uploadImage.single("image"), createWishlistItem);

router.patch("/items/:id", uploadImage.single("image"), updateWishlistItem);

router.delete("/items/:id", deleteWishlistItem);

// Reservations
router.post("/items/:id/reservation", reserveGift);
router.delete("/items/:id/reservation", cancelReservation);

router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      message: error.message,
    });
  }

  if (error.message === "Only JPG, PNG and WebP images are allowed") {
    return res.status(400).json({
      message: error.message,
    });
  }

  next(error);
});

export default router;
