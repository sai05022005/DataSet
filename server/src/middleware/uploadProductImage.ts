import multer from "multer";
import path from "path";

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, "uploads/products");
  },
  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname);
    const fileName = `product-${Date.now()}${extension}`;
    callback(null, fileName);
  },
});

export const uploadProductImage = multer({
  storage,
  limits: {
    fileSize: 2 * 1024 * 1024,
  },
  fileFilter: (req, file, callback) => {
    if (
      file.mimetype === "image/jpeg" ||
      file.mimetype === "image/png" ||
      file.mimetype === "image/webp"
    ) {
      callback(null, true);
    } else {
      callback(new Error("Invalid file type."));
    }
  },
});
