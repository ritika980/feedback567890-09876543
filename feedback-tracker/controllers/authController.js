const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const { JWT_SECRET } = require("../config/runtime");
const User = require("../models/User");

const generateToken = (userId) => {
	return jwt.sign({ id: userId }, JWT_SECRET, {
		expiresIn: "7d"
	});
};

const registerUser = async (req, res, next) => {
	try {
		const { name, email, password } = req.body;

		if (!name || !email || !password) {
			return res.status(400).json({
				message: "Name, email, and password are required"
			});
		}

		const existingUser = await User.findOne({ email: email.toLowerCase() });

		if (existingUser) {
			return res.status(409).json({
				message: "User already exists"
			});
		}

		const salt = await bcrypt.genSalt(10);
		const hashedPassword = await bcrypt.hash(password, salt);

		const user = await User.create({
			name,
			email: email.toLowerCase(),
			password: hashedPassword
		});

		res.status(201).json({
			success: true,
			token: generateToken(user.id),
			user: {
				id: user._id,
				name: user.name,
				email: user.email
			}
		});
	} catch (error) {
			if (error && error.code === 11000) {
				return res.status(409).json({
					message: "User already exists"
				});
			}

		next(error);
	}
};

const loginUser = async (req, res, next) => {
	try {
		const { email, password } = req.body;

		if (!email || !password) {
			return res.status(400).json({
				message: "Email and password are required"
			});
		}

		const user = await User.findOne({ email: email.toLowerCase() });

		if (!user) {
			return res.status(401).json({
				message: "Invalid credentials"
			});
		}

		const isPasswordValid = await bcrypt.compare(password, user.password);

		if (!isPasswordValid) {
			return res.status(401).json({
				message: "Invalid credentials"
			});
		}

		res.status(200).json({
			success: true,
			token: generateToken(user.id),
			user: {
				id: user._id,
				name: user.name,
				email: user.email
			}
		});
	} catch (error) {
		next(error);
	}
};

module.exports = {
	registerUser,
	loginUser
};
