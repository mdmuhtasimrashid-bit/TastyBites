import jwt from "jsonwebtoken";

const authMiddleware = async (req, res, next) => {
  // Remove bypass: enforce authentication
  
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ success: false, message: "Not Authorized. Please login again." });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    console.error("Auth error:", error);
    res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
};
export default authMiddleware;