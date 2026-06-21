import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { db } from "./src/db/db.ts";
import { projects, users, attendance, site_entries } from "./src/db/schema.ts";

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // API Route - Get all projects
  app.get("/api/projects", async (req, res) => {
    try {
      const data = await db.select().from(projects);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API Route - Create project
  app.post("/api/projects", async (req, res) => {
    try {
      const { name, location, budget } = req.body;
      const result = await db.insert(projects).values({ name, location, budget }).returning();
      res.json(result[0]);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // Provide a catch-all route that renders index.html
    const expressVersion = (express as any).version || '4.21.0'; // approximate
    if (expressVersion.startsWith('5')) {
      app.get('*all', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    } else {
      app.get('*', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
