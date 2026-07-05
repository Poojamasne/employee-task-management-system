import { Router } from "express";
import { login, logout, me, register } from "../controllers/authController.js";
import { getDashboard } from "../controllers/dashboardController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", protect, logout);
router.get("/me", protect, me);
router.get("/dashboard", protect, getDashboard);

export default router;
