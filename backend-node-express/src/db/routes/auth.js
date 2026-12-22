import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { hash, matches, validPassword, upgradeLegacy } from "../password.js";
const router = express.Router();
router.post("/register", async (req, res) => {
  const { username, email, password } = req.body ?? {};
  if (
    !validPassword(password) ||
    typeof username !== "string" ||
    typeof email !== "string"
  )
    return res.sendStatus(400);
  const user = await User.create({
    username,
    email,
    password: await hash(password),
  });
  res
    .status(201)
    .json({ _id: user.id, username: user.username, email: user.email });
});
router.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    password.length > 256
  )
    return res.sendStatus(400);
  const user = await User.findOne({ email }).select("+password");
  if (
    !(await matches(password, user?.password)) &&
    !(await upgradeLegacy(user, password))
  )
    return res.sendStatus(401);
  const accessToken = jwt.sign(
    { id: user.id, version: user.version },
    process.env.SECRET_KEY,
    { expiresIn: "1h", algorithm: "HS256" },
  );
  res.json({
    _id: user.id,
    username: user.username,
    email: user.email,
    isAdmin: user.isAdmin,
    profilePic: user.profilePic,
    accessToken,
  });
});
export default router;
