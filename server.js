// server.ts
import "dotenv/config";
import cors from "cors";
import express from "express";
import fs2 from "node:fs";
import path2 from "node:path";

// src/server/middleware/errorHandler.ts
function apiNotFoundHandler(req, res) {
  res.status(404).json({
    error: `Rota n\xE3o encontrada: ${req.method} ${req.originalUrl}`
  });
}
function apiErrorHandler(err, _req, res, _next) {
  const message = err instanceof Error ? err.message : "Erro interno do servidor.";
  console.error("[API Error]", err);
  res.status(500).json({
    error: "N\xE3o foi poss\xEDvel processar a solicita\xE7\xE3o no momento.",
    details: process.env.NODE_ENV === "development" ? message : void 0
  });
}

// src/server/routes/product.routes.ts
import { Router } from "express";

// src/server/services/product.service.ts
import fs from "node:fs/promises";
import path from "node:path";
var DATA_DIR = path.resolve(process.cwd(), "src", "server", "data");
var ProductService = class {
  async readJsonFile(filename) {
    const filePath = path.resolve(DATA_DIR, filename);
    if (!filePath.startsWith(DATA_DIR + path.sep)) {
      throw new Error("Caminho de dados inv\xE1lido.");
    }
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw);
  }
  async getCategories() {
    return this.readJsonFile("categories.json");
  }
  async getProducts(filters = {}) {
    const products = await this.readJsonFile("products.json");
    let result = [...products];
    if (filters.category && filters.category !== "all") {
      const normalizedCategory = filters.category.trim().toLowerCase();
      result = result.filter(
        (product) => product.category.toLowerCase() === normalizedCategory
      );
    }
    if (typeof filters.featured === "boolean") {
      result = result.filter((product) => product.featured === filters.featured);
    }
    if (filters.search && filters.search.trim().length > 0) {
      const term = filters.search.trim().toLowerCase();
      result = result.filter(
        (product) => product.name.toLowerCase().includes(term) || product.description.toLowerCase().includes(term) || product.categoryLabel.toLowerCase().includes(term)
      );
    }
    switch (filters.sort) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "newest":
      default:
        result.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
    }
    return result;
  }
  async getProductById(idOrSlug) {
    const normalized = idOrSlug.trim().toLowerCase();
    if (!normalized) {
      return null;
    }
    const products = await this.readJsonFile("products.json");
    const found = products.find(
      (item) => item.id.toLowerCase() === normalized || item.slug.toLowerCase() === normalized
    );
    return found ?? null;
  }
};
var productService = new ProductService();

// src/server/controllers/product.controller.ts
var VALID_SORTS = /* @__PURE__ */ new Set(["newest", "price-asc", "price-desc"]);
async function listProducts(req, res, next) {
  try {
    const category = typeof req.query.category === "string" ? req.query.category : void 0;
    const search = typeof req.query.search === "string" ? req.query.search : void 0;
    const rawSort = typeof req.query.sort === "string" ? req.query.sort : "newest";
    const sort = VALID_SORTS.has(rawSort) ? rawSort : "newest";
    const featured = req.query.featured === "true" ? true : req.query.featured === "false" ? false : void 0;
    const products = await productService.getProducts({
      category,
      search,
      sort,
      featured
    });
    res.json({
      data: products,
      total: products.length
    });
  } catch (error) {
    next(error);
  }
}
async function getProductById(req, res, next) {
  try {
    const id = typeof req.params.id === "string" ? req.params.id : "";
    const product = await productService.getProductById(id);
    if (!product) {
      res.status(404).json({
        error: "Produto n\xE3o encontrado."
      });
      return;
    }
    res.json({ data: product });
  } catch (error) {
    next(error);
  }
}
async function listCategories(_req, res, next) {
  try {
    const categories = await productService.getCategories();
    res.json({
      data: categories,
      total: categories.length
    });
  } catch (error) {
    next(error);
  }
}

// src/server/routes/product.routes.ts
var productRouter = Router();
productRouter.get("/products", listProducts);
productRouter.get("/products/:id", getProductById);
productRouter.get("/categories", listCategories);
var product_routes_default = productRouter;

// server.ts
async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3e3;
  const isProd = process.env.NODE_ENV === "production";
  const allowedOrigin = process.env.CORS_ORIGIN?.trim();
  app.use(
    cors({
      origin: allowedOrigin ? allowedOrigin.split(",").map((o) => o.trim()) : true,
      methods: ["GET", "OPTIONS"]
    })
  );
  app.use(express.json());
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", store: "USERAMA" });
  });
  app.use("/api", product_routes_default);
  app.use("/api", apiNotFoundHandler);
  app.use(apiErrorHandler);
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path2.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.use((_req, res) => {
      const indexFile = path2.join(distDir, "index.html");
      if (fs2.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build de produ\xE7\xE3o n\xE3o encontrado. Execute npm run build.");
      }
    });
  }
  app.listen(port, "0.0.0.0", () => {
    console.log(`USERAMA servidor rodando em http://0.0.0.0:${port}`);
  });
}
startServer().catch((error) => {
  console.error("Falha ao iniciar servidor USERAMA:", error);
  process.exit(1);
});
