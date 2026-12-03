import { Router } from "express";
import { upsertSizeChart } from "../controllers/adminController.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

router.put("/size-charts", requireAuth, requireAdmin, upsertSizeChart);

export default router;
