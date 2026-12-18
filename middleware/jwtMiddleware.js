import { jwtVerify, createRemoteJWKSet } from "jose";

const JWKS = createRemoteJWKSet(
  new URL(`${process.env.BETTER_AUTH_URL}/api/auth/jwks`)
);

const jwtMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied! JWT token required.",
      });
    }

    const token = authHeader.split(" ")[1];

    const { payload } = await jwtVerify(token, JWKS, {
      issuer: process.env.BETTER_AUTH_URL,
      audience: process.env.BETTER_AUTH_URL,
    });

    req.user = {
      ...payload,
      id: payload.sub,
      role: payload.role,
      status: payload.status,
    };

    if (req.user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is blocked!",
      });
    }

    next();
  } catch (error) {
  console.error("JWT Verification Error:", error);

  return res.status(401).json({
    success: false,
    message: "Invalid or expired JWT token.",
    error: error.message,
  });
}
};

export default jwtMiddleware;