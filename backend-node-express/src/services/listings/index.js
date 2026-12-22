import { randomUUID } from "node:crypto";
import express from "express";
import multer from "multer";
import sharp from "sharp";
import { v2 as cloudinary } from "cloudinary";
import { rateLimit } from "express-rate-limit";
import { readListings, changeListings } from "../../lib/fs-tools.js";
import { fields } from "../../validation/listingValidation.js";
import verify from "../../verifyToken.js";
const router = express.Router();
const owned = (req, item) =>
  item.id === req.params.id && (req.user.isAdmin || item.owner === req.user.id);
function csv(value) {
  const text = String(value ?? "");
  return (
    '"' +
    (/^[\s]*[=+@-]/.test(text) ? "'" : "") +
    text.replaceAll('"', '""') +
    '"'
  );
}
router.get("/", async (req, res) => res.json(await readListings()));
router.get("/s/:term", async (req, res) => {
  const term = req.params.term.toLowerCase();
  res.json(
    (await readListings()).filter((item) =>
      item.title.toLowerCase().includes(term),
    ),
  );
});
router.get("/download/csv", async (req, res) => {
  const rows = (await readListings()).map(({ id, title, description, price }) =>
    [id, title, description, price].map(csv).join(","),
  );
  res
    .attachment("listings.csv")
    .send(["id,title,description,price", ...rows].join("\r\n"));
});
router.get("/:id", async (req, res) => {
  const book = (await readListings()).find((item) => item.id === req.params.id);
  if (!book) return res.sendStatus(404);
  res.json(book);
});
router.use(verify);
router.post("/", async (req, res) => {
  const data = fields(req.body);
  if (!data) return res.sendStatus(400);
  const book = {
    ...data,
    id: randomUUID(),
    createdAt: new Date(),
    owner: req.user.id,
  };
  await changeListings((items) => {
    items.push(book);
    return book;
  });
  res.status(201).json(book);
});
async function update(req, res, values) {
  const book = await changeListings((items) => {
    const item = items.find((candidate) => owned(req, candidate));
    return item && Object.assign(item, values, { updatedAt: new Date() });
  });
  if (!book) return res.sendStatus(404);
  res.json(book);
}
router.put("/:id", async (req, res) => {
  const data = fields(req.body);
  if (!data) return res.sendStatus(400);
  return update(req, res, data);
});
router.delete("/:id", async (req, res) => {
  const removed = await changeListings((items) => {
    const index = items.findIndex((item) => owned(req, item));
    if (index >= 0) return items.splice(index, 1)[0];
  });
  if (!removed) return res.sendStatus(404);
  res.json(removed);
});
const upload = multer({ limits: { fileSize: 5242880, files: 1, fields: 0 } });
router.post(
  "/:id/upload/images",
  rateLimit({ windowMs: 60000, limit: 5 }),
  async (req, res, next) => {
    if (!(await readListings()).some((item) => owned(req, item)))
      return res.sendStatus(404);
    if (!process.env.CLOUDINARY_URL) return res.sendStatus(503);
    next();
  },
  upload.single("image"),
  async (req, res) => {
    if (
      !req.file ||
      !["image/png", "image/jpeg", "image/webp"].includes(req.file.mimetype)
    )
      return res.sendStatus(400);
    let bytes;
    try {
      const input = sharp(req.file.buffer, { limitInputPixels: 16000000 });
      if (!["png", "jpeg", "webp"].includes((await input.metadata()).format))
        return res.sendStatus(400);
      bytes = await input
        .rotate()
        .resize(960, 1200, { fit: "inside", withoutEnlargement: true })
        .webp()
        .toBuffer();
    } catch {
      return res.sendStatus(400);
    }
    const result = await new Promise((resolve, reject) =>
      cloudinary.uploader
        .upload_stream(
          { folder: "book-marketplace-hackerspace/images" },
          (err, data) => (err ? reject(err) : resolve(data)),
        )
        .end(bytes),
    );
    return update(req, res, { image: result.secure_url });
  },
);
export default router;
