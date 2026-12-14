import { Router } from "express";
import multer from "multer";
import {
  createScan,
  listScans,
  getScan,
  deleteScan,
} from "../controllers/scanController.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpeg|png|webp)$/.test(file.mimetype)) cb(null, true);
    else cb(new Error("Only JPG, PNG or WebP images are allowed."));
  },
});

const router = Router();

router.post("/", upload.single("image"), createScan);
router.get("/", listScans);
router.get("/:id", getScan);
router.delete("/:id", deleteScan);

export default router;
