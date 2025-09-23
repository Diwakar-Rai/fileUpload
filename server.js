import express from "express";
import dotenv from "dotenv";
import { upload } from "./middleware/multer.js";
import cloudinary from "./cloudinary.js";
import cors from "cors";
import fetch from "node-fetch";
import { load } from "cheerio";
dotenv.config();

const app = express();
app.use(cors());

app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    const filePath = req.file.path;

    const result = await cloudinary.uploader.upload(filePath, {
      resource_type: "raw",
      folder: "uploads",
    });
    return res.json({
      success: true,
      url: req.file.path,
      public_id: req.file.filename,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get("/files", async (req, res) => {
  try {
    const result = await cloudinary.api.resources({
      type: "upload",
      resource_type: "raw",
      prefix: "uploads/",
    });

    res.json({
      count: result.resources.length,
      files: result.resources.map(file => ({
        url: file.secure_url,
      })),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/scrape", async (req, res) => {
  try {
    const { url } = req.query;
    if (!url) return res.status(400).send("URL is required");

    const response = await fetch(url);
    const html = await response.text();

    const $ = load(html);

    $("script, style, noscript, meta, link").remove();

    let text = "";
    $("body *").each((i, el) => {
      const tag = el.tagName.toLowerCase();
      if (["p", "h1", "h2", "h3", "h4", "h5", "h6", "li"].includes(tag)) {
        text += $(el).text().trim() + "\n\n";
      }
    });

    const cleanedText = text.replace(/\s+/g, " ").trim();

    res.send(cleanedText);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

app.listen(process.env.PORT, () => {
  console.log(`Server running on http://localhost:${process.env.PORT}`);
});
