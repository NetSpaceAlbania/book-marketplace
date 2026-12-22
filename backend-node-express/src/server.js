import mongoose from "mongoose";
import app from "./app.js";
if (
  !process.env.MONGO_URL ||
  Buffer.byteLength(process.env.SECRET_KEY || "") < 32
) {
  throw new Error(
    "Configure MONGO_URL and a random SECRET_KEY of at least 32 bytes.",
  );
}
await mongoose.connect(process.env.MONGO_URL);
app.listen(Number(process.env.PORT || 3001), process.env.HOST || "127.0.0.1");
