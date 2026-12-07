import fs from "fs";
import path from "path";
import { parse } from "yaml";

function loadSwaggerDocument() {
  const possibleFilePaths = [
    path.resolve(process.cwd(), "src", "docs", "openapi.yaml"),
    path.resolve(process.cwd(), "dist", "docs", "openapi.yaml"),
  ];

  const swaggerFilePath = possibleFilePaths.find((filePath) =>
    fs.existsSync(filePath),
  );
  if (!swaggerFilePath) {
    throw new Error(
      "Swagger file was not found. Expected src/docs/openapi.yaml.",
    );
  }

  const swaggerFileContent = fs.readFileSync(swaggerFilePath, "utf8");
  return parse(swaggerFileContent);
}

export const swaggerDocument = loadSwaggerDocument();
export const swaggerUiOptions = {
  explorer: true,
  customSiteTitle: "E-Commerce Catalog API Documentation",
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    filter: true,
    tryItOutEnabled: true,
  },
};
