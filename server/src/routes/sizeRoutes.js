import { Router } from "express";
import { recommendSize } from "../controllers/sizeController.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

router.get("/recommend", requireAuth, recommendSize);

export default router;
