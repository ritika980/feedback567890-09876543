const express = require("express");

const protect = require("../middleware/authMiddleware");
const {
	createFeedback,
	getFeedbacks,
	getFeedbackById,
	updateFeedback,
	deleteFeedback
} = require("../controllers/feedbackController");

const router = express.Router();

router.use(protect);

router.get("/", getFeedbacks);
router.post("/", createFeedback);
router.get("/:id", getFeedbackById);
router.put("/:id", updateFeedback);
router.delete("/:id", deleteFeedback);

module.exports = router;
