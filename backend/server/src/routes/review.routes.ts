import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { requireRole } from "../middleware/role";
import { add, listAll, listForProduct, listMine, remove, setHidden, update } from "../controllers/reviewController";

const router = Router();

router.get("/product/:productId", listForProduct);
router.get("/mine", requireAuth, listMine);
router.get("/", requireAuth, requireRole("admin"), listAll);
router.patch("/:id/hidden", requireAuth, requireRole("admin"), setHidden);
router.post("/", requireAuth, add);
router.put("/:id", requireAuth, update);
router.delete("/:id", requireAuth, remove);

export default router;
