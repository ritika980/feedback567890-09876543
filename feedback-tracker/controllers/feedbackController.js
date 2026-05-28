const Feedback = require("../models/Feedback");

const createFeedback = async (req, res, next) => {
	try {
		const { title, message, category, rating } = req.body;

		if (!title || !message) {
			return res.status(400).json({
				message: "Title and message are required"
			});
		}

		const feedback = await Feedback.create({
			title,
			message,
			category,
			rating,
			createdBy: req.user.id
		});

		res.status(201).json({
			success: true,
			feedback
		});
	} catch (error) {
		next(error);
	}
};

const getFeedbacks = async (req, res, next) => {
	try {
		const feedbacks = await Feedback.find({ createdBy: req.user.id }).sort({
			createdAt: -1
		});

		res.status(200).json({
			success: true,
			count: feedbacks.length,
			feedbacks
		});
	} catch (error) {
		next(error);
	}
};

const getFeedbackById = async (req, res, next) => {
	try {
		const feedback = await Feedback.findOne({
			_id: req.params.id,
			createdBy: req.user.id
		});

		if (!feedback) {
			return res.status(404).json({
				message: "Feedback not found"
			});
		}

		res.status(200).json({
			success: true,
			feedback
		});
	} catch (error) {
		next(error);
	}
};

const updateFeedback = async (req, res, next) => {
	try {
		const feedback = await Feedback.findOneAndUpdate(
			{
				_id: req.params.id,
				createdBy: req.user.id
			},
			req.body,
			{
				new: true,
				runValidators: true
			}
		);

		if (!feedback) {
			return res.status(404).json({
				message: "Feedback not found"
			});
		}

		res.status(200).json({
			success: true,
			feedback
		});
	} catch (error) {
		next(error);
	}
};

const deleteFeedback = async (req, res, next) => {
	try {
		const deleted = await Feedback.findOneAndDelete({
			_id: req.params.id,
			createdBy: req.user.id
		});

		if (!deleted) {
			return res.status(404).json({
				message: "Feedback not found"
			});
		}

		res.status(200).json({
			success: true,
			message: "Feedback deleted successfully"
		});
	} catch (error) {
		next(error);
	}
};

module.exports = {
	createFeedback,
	getFeedbacks,
	getFeedbackById,
	updateFeedback,
	deleteFeedback
};
