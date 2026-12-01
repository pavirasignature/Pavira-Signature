const express = require("express");
const router = express.Router();
const {
  uploadSingle,
  handleSingleUpload,
  uploadMultiple,
  handleMultipleUpload,
  deleteImage,
  generatePresignedUrls,
} = require("../controllers/uploadController");
const { protect, authorize } = require("../middleware/auth");

// Upload single image (Admin only)
router.post("/single", protect, authorize("admin"), uploadSingle, handleSingleUpload);

// Upload multiple images (Admin only)
router.post("/multiple", protect, authorize("admin"), uploadMultiple, handleMultipleUpload);

// Generate presigned URLs for direct uploads (Admin only)
router.post("/presigned", protect, authorize("admin"), generatePresignedUrls);

// Delete image (Admin only)
router.delete("/:publicId", protect, authorize("admin"), deleteImage);

module.exports = router;
