"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadProductImage = void 0;
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const storage = multer_1.default.diskStorage({
    destination: (req, file, callback) => {
        callback(null, "uploads/products");
    },
    filename: (req, file, callback) => {
        const extension = path_1.default.extname(file.originalname);
        const fileName = `product-${Date.now()}${extension}`;
        callback(null, fileName);
    },
});
exports.uploadProductImage = (0, multer_1.default)({
    storage,
    limits: {
        fileSize: 2 * 1024 * 1024,
    },
    fileFilter: (req, file, callback) => {
        if (file.mimetype === "image/jpeg" ||
            file.mimetype === "image/png" ||
            file.mimetype === "image/webp") {
            callback(null, true);
        }
        else {
            callback(new Error("Invalid file type."));
        }
    },
});
//# sourceMappingURL=uploadProductImage.js.map