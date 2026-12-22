import express from "express";
import User from "../models/User.js";
import verify from "../../verifyToken.js";
import { hash, validPassword } from "../password.js";
const router = express.Router();
router.use(verify);
function owner(req, res, next) {
  if (req.user.id !== req.params.id && !req.user.isAdmin)
    return res.sendStatus(403);
  next();
}
function admin(req, res, next) {
  if (!req.user.isAdmin) return res.sendStatus(403);
  next();
}
router.put("/:id", owner, async (req, res) => {
  const changes = {};
  for (const key of ["username", "profilePic", "email"]) {
    if (typeof req.body?.[key] === "string") changes[key] = req.body[key];
  }
  if (req.body?.password !== undefined) {
    if (!validPassword(req.body.password)) return res.sendStatus(400);
    changes.password = await hash(req.body.password);
  }
  if (!Object.keys(changes).length) return res.sendStatus(400);
  const update = { $set: changes };
  if (changes.password || changes.email) update.$inc = { version: 1 };
  const result = await User.findByIdAndUpdate(req.params.id, update, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!result) return res.sendStatus(404);
  res.json(result);
});
router.delete("/:id", owner, async (req, res) => {
  const removed = await User.findByIdAndDelete(req.params.id);
  res.sendStatus(removed ? 204 : 404);
});
router.get("/find/:id", owner, async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.sendStatus(404);
  res.json(user);
});
router.get("/", admin, async (req, res) =>
  res.json(
    await User.find()
      .sort({ _id: -1 })
      .limit(req.query.new ? 10 : 100),
  ),
);
router.get("/stats", admin, async (req, res) => {
  const since = new Date();
  since.setUTCMonth(since.getUTCMonth() - 11, 1);
  since.setUTCHours(0, 0, 0, 0);
  res.json(
    await User.aggregate([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          total: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  );
});
export default router;
