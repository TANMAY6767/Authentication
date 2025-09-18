import User from "../../models/user.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { sendResponse } from "../../utils/apiResonse.js";
import { statusType } from "../../utils/statusType.js";
import { validateEmail } from "../../helper/common.js";
import { uploadOnCloudinary } from "../../utils/cloudinary.js";

// Token generator functions
const generateAccessToken = (user) => {
  return jwt.sign(
    { user_id: user._id, role: user.role },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: "15m" }
  );
};

const generateRefreshToken = (user) => {
  return jwt.sign(
    { user_id: user._id, role: user.role },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: "7d" }
  );
};

// ✅ Secure cookies
const cookieOptions = {
  httpOnly: true, // prevent XSS
  secure: process.env.NODE_ENV === "production", // only https in prod
  sameSite: "Strict",
};

const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return sendResponse(res, false, null, "Fields cannot be empty", statusType.BAD_REQUEST);
  }

  if (!validateEmail(email)) {
    return sendResponse(res, false, null, "Invalid email id", statusType.BAD_REQUEST);
  }

  let user = await User.findOne({ email, provider: "local" });
  if (user) {
    return sendResponse(res, false, null, "User already exists, please login", statusType.BAD_REQUEST);
  }

  // Upload avatar if provided
  let avatar = null;
  if (req.files && req.files.image) {
    const avatarLocalPath = req.files.image[0].path;
    const image_temp = await uploadOnCloudinary(avatarLocalPath, { secure: true });
    avatar = image_temp?.secure_url;
  }

  // Hash password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  // Save User
  user = await User.create({
    name,
    email,
    password: hashedPassword,
    avatar,
    provider: "local",
  });

  // Generate Tokens
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  // Store refreshToken in DB
  user.refreshToken = refreshToken;
  await user.save();

  // Prepare response
  const userData = user.toObject();
  delete userData.password;
  delete userData.refreshToken;

  return res
    .status(201)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json({
      status: true,
      success: true,
      accessToken,
      message: "User registered successfully",
      data: userData,
    });
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return sendResponse(res, false, null, "Email and password are required", statusType.BAD_REQUEST);
  }

  if (!validateEmail(email)) {
    return sendResponse(res, false, null, "Invalid email id", statusType.BAD_REQUEST);
  }

  const user = await User.findOne({ email, provider: "local" }).select("+password");
  if (!user) {
    return sendResponse(res, false, null, "User does not exist", statusType.BAD_REQUEST);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return sendResponse(res, false, null, "Email or password is incorrect", statusType.BAD_REQUEST);
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  user.refreshToken = refreshToken;
  await user.save();

  const userData = user.toObject();
  delete userData.password;
  delete userData.refreshToken;

  return res
    .status(200)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json({
      status: true,
      success: true,
      accessToken,
      message: "Login successful",
      data: userData,
    });
});

export { registerUser, loginUser };
