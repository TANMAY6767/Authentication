import express from "express";
import { upload } from "../../middlewares/multer.middleware.js";
import { loginUser, registerUser } from "./userController.js";
import { googleAuth,getCurrentUser,logoutUser } from "./GoogleUserController.js"; // 👈 add this
import { verifyJWT } from "../../middlewares/auth.middleware.js";


const userRoute = express.Router();

// Local auth
userRoute.post(
  "/register",
  upload.fields([{ name: "image", maxCount: 1 }]),
  registerUser
);
userRoute.post("/login", loginUser);

// Google auth
userRoute.post("/google", googleAuth); // 👈 separate route
userRoute.use(verifyJWT);
userRoute.get("/me", getCurrentUser);
userRoute.get("/logout", logoutUser);
// Example profile routes


export { userRoute };
