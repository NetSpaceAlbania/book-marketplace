import express from "express";
import helmet from "helmet";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import listings from "./services/listings/index.js";
import auth from "./db/routes/auth.js";
import users from "./db/routes/users.js";
const app = express();
app.use(helmet());
if (process.env.CLIENT_ORIGIN)
  app.use(cors({ origin: process.env.CLIENT_ORIGIN }));
app.use(express.json({ limit: "32kb" }));
app.use("/auth", rateLimit({ windowMs: 60000, limit: 10 }), auth);
app.use("/users", users);
app.use("/listings", listings);
app.use((req, res) => res.sendStatus(404));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.code === 11000) return res.sendStatus(409);
  if (error.name === "MulterError" || error.status === 413)
    return res.sendStatus(413);
  if (
    ["ValidationError", "CastError"].includes(error.name) ||
    error.status === 400
  )
    return res.sendStatus(400);
  res.sendStatus(500);
});
export default app;
