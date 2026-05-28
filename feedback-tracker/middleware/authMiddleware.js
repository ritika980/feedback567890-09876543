const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config/runtime");

const protect = (req, res, next) => {
  const authorizationHeader = req.headers.authorization || "";
  let token = authorizationHeader;

  if (!token) {
    return res.status(401).json({
      message: "No token provided"
    });
  }

  if (authorizationHeader.startsWith("Bearer ")) {
    token = authorizationHeader.split(" ")[1];
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid token"
    });
  }
};

module.exports = protect;