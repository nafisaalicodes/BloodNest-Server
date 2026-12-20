import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../config/auth.js";
import jwtMiddleware from "./jwtMiddleware.js";

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      return jwtMiddleware(req, res, next);
    }

    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized! Please login first.",
      });
    }

    if (session.user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked. Please contact admin.",
      });
    }

    req.user = session.user;
    req.session = session.session;

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Authentication failed.",
    });
  }
};

export default authMiddleware;