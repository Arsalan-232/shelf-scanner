import { Router } from "express";
import multer from "multer";
import { requireAuth } from "../middleware/auth.js";
import {
  createScan,
  listScans,
  getScan,
  deleteScan,
} from "../controllers/scanController.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpeg|png|webp)$/.test(file.mimetype)) cb(null, true);
    else cb(new Error("Only JPG, PNG or WebP images are allowed."));
  },
});

const router = Router();
router.use(requireAuth);
router.post("/", upload.single("image"), createScan);
router.get("/", listScans);
router.get("/:id", getScan);
router.delete("/:id", deleteScan);

export default router;
