import jwt from "jsonwebtoken";
import User from "./db/models/User.js";
export default async function verify(req, res, next) {
  const token = /^Bearer (\S+)$/i.exec(
    req.get("authorization") || req.get("token"),
  )?.[1];
  if (!token) return res.sendStatus(401);
  let claims;
  try {
    claims = jwt.verify(token, process.env.SECRET_KEY, {
      algorithms: ["HS256"],
    });
  } catch {
    return res.sendStatus(401);
  }
  const user = await User.findById(claims.id);
  if (!user || user.version !== claims.version) return res.sendStatus(401);
  req.user = user;
  next();
}
