"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.swaggerUiOptions = exports.swaggerDocument = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const yaml_1 = require("yaml");
function loadSwaggerDocument() {
    const possibleFilePaths = [
        path_1.default.resolve(process.cwd(), "src", "docs", "openapi.yaml"),
        path_1.default.resolve(process.cwd(), "dist", "docs", "openapi.yaml"),
    ];
    const swaggerFilePath = possibleFilePaths.find((filePath) => fs_1.default.existsSync(filePath));
    if (!swaggerFilePath) {
        throw new Error("Swagger file was not found. Expected src/docs/openapi.yaml.");
    }
    const swaggerFileContent = fs_1.default.readFileSync(swaggerFilePath, "utf8");
    return (0, yaml_1.parse)(swaggerFileContent);
}
exports.swaggerDocument = loadSwaggerDocument();
exports.swaggerUiOptions = {
    explorer: true,
    customSiteTitle: "E-Commerce Catalog API Documentation",
    swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        filter: true,
        tryItOutEnabled: true,
    },
};
//# sourceMappingURL=swagger.js.map