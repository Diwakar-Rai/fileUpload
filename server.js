import express from "express";
import dotenv from "dotenv";
import { upload } from "./middleware/multer.js";
import cloudinary from "./cloudinary.js";

dotenv.config();

const app = express();

app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    console.log(req.file);
    const filePath = req.file.path;

    const result = await cloudinary.uploader.upload(filePath, {
      resource_type: "raw",
      folder: "uploads",
    });

    res.json({
      message: "File uploaded successfully",
      url: result.secure_url,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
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

app.listen(process.env.PORT, () => {
  console.log(`Server running on http://localhost:${process.env.PORT}`);
});
