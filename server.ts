import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { db } from "./src/db/db.ts";
import { projects, users } from "./src/db/schema.ts";
import { eq } from "drizzle-orm";

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "50mb" })); // allow big base64 images
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  const PORT = 3000;

  // --- SYSTEM SETUP API ---
  app.get("/api/system/setup-status", async (req, res) => {
    try {
      const existingAdmins = await db.select().from(users).where(eq(users.role, 'Admin')).limit(1);
      res.json({ hasAdmin: existingAdmins.length > 0 });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to check setup status" });
    }
  });

  app.post("/api/system/create-admin", async (req, res) => {
    try {
      const existingAdmins = await db.select().from(users).where(eq(users.role, 'Admin')).limit(1);
      if (existingAdmins.length > 0) {
        return res.status(400).json({ error: "Admin already exists" });
      }

      const { name, phone, pin } = req.body;
      if (!name || !phone || !pin) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const newAdmin = {
        id: `u-admin-${Date.now()}`,
        name,
        role: "Admin",
        phone,
        pin,
        assigned_projects: [],
        status: "Active",
        petty_cash_balance: 0,
      };

      await db.insert(users).values(newAdmin);
      res.json({ success: true, user: newAdmin });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to create admin" });
    }
  });

  // --- USERS API ---
  app.get("/api/users", async (req, res) => {
    try {
      const data = await db.select().from(users);
      res.json(data);
    } catch (err: any) { res.status(500).json({ error: err.message }); }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const user = req.body;
      const result = await db.insert(users).values({
        id: user.id || `u-${Date.now()}`,
        name: user.name,
        role: user.role,
        phone: user.phone,
        pin: user.pin,
        assigned_projects: user.assignedProjects || [],
        status: user.status || "Active",
        petty_cash_balance: user.pettyCashBalance || 0,
        address_proof: user.addressProof
      }).returning();
      res.json(result[0]);
    } catch (err: any) { res.status(500).json({ error: err.message }); }
  });
  
  app.put("/api/users/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const data: any = {};
      if (updates.name !== undefined) data.name = updates.name;
      if (updates.role !== undefined) data.role = updates.role;
      if (updates.phone !== undefined) data.phone = updates.phone;
      if (updates.pin !== undefined) data.pin = updates.pin;
      if (updates.status !== undefined) data.status = updates.status;
      if (updates.assignedProjects !== undefined) data.assigned_projects = updates.assignedProjects;
      if (updates.pettyCashBalance !== undefined) data.petty_cash_balance = updates.pettyCashBalance;
      if (updates.photo !== undefined) data.photo = updates.photo;
      if (updates.addressProof !== undefined) data.address_proof = updates.addressProof;

      const result = await db.update(users).set(data).where(eq(users.id, id)).returning();
      res.json(result[0] || {});
    } catch (err: any) { res.status(500).json({ error: err.message }); }
  });

  app.delete("/api/users/:id", async (req, res) => {
    try {
      await db.delete(users).where(eq(users.id, req.params.id));
      res.json({ success: true });
    } catch (err: any) { res.status(500).json({ error: err.message }); }
  });

  // --- PROJECTS API ---
  app.get("/api/projects", async (req, res) => {
    try {
      const data = await db.select().from(projects);
      res.json(data);
    } catch (err: any) { res.status(500).json({ error: err.message }); }
  });

  app.post("/api/projects", async (req, res) => {
    try {
      const p = req.body;
      const result = await db.insert(projects).values({
        id: p.id || `p-${Date.now()}`,
        name: p.name,
        department: p.department,
        scheme: p.scheme,
        location: p.location,
        incharge: p.incharge,
        budget: p.budget,
        woValue: p.woValue,
        documents: p.documents || [],
        labors: p.labors || [],
        expenses: p.expenses || { material: 0, shifting: 0, labor: 0, machinery: 0, misc: 0 },
        expenseItems: p.expenseItems || [],
        status: p.status || "Active"
      }).returning();
      res.json(result[0]);
    } catch (err: any) { res.status(500).json({ error: err.message }); }
  });

  app.put("/api/projects/:id", async (req, res) => {
    try {
      const id = req.params.id;
      const updates = req.body;
      const result = await db.update(projects).set(updates).where(eq(projects.id, id)).returning();
      res.json(result[0]);
    } catch (err: any) { res.status(500).json({ error: err.message }); }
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
    const expressVersion = (express as any).version || '4.21.0';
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
