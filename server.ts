import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_placeholder");

// ─── Supabase Admin Client (server-side only) ───────────────────────────────
const SUPABASE_URL = process.env.SUPABASE_URL || "";
const SUPABASE_SRK = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

const supabaseAdmin = (SUPABASE_URL && SUPABASE_SRK)
  ? createClient(SUPABASE_URL, SUPABASE_SRK, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
  : null;

if (!supabaseAdmin) {
  console.warn("[Supabase] SUPABASE_SERVICE_ROLE_KEY not set — admin endpoints disabled.");
}

async function startServer() {
  const app = express();
  const PORT = 3000;
  app.use(express.json());

  // ─── GET /api/auth/me — Verify Supabase JWT & return user ─────────────────
  app.get("/api/auth/me", async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader) return res.status(401).json({ error: "No token" });
      const token = authHeader.replace("Bearer ", "");
      const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
      if (error || !user) return res.status(401).json({ error: "Invalid or expired token" });
      return res.json({ user: { id: user.id, email: user.email, name: user.user_metadata?.full_name } });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  // ─── GET /api/admin/clients — List all clients (admin only) ────────────────
  app.get("/api/admin/clients", async (req, res) => {
    try {
      const { data, error } = await supabaseAdmin
        .from("clients")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return res.json({ clients: data });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  // ─── POST /api/create-checkout-session ─────────────────────────────────────
  app.post("/api/create-checkout-session", async (req, res) => {
    try {
      const { items } = req.body;
      const lineItems = items.map((item: any) => ({
        price: item.stripePriceId,
        quantity: item.quantity,
      }));
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: lineItems,
        mode: "payment",
        success_url: `${process.env.APP_URL || "http://localhost:3000"}/success`,
        cancel_url: `${process.env.APP_URL || "http://localhost:3000"}/cart`,
      });
      res.json({ id: session.id });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ─── Vite Dev Middleware ────────────────────────────────────────────────────
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      configFile: path.resolve(__dirname, "vite.config.ts"),
      root: __dirname,
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[LEO] Server running on http://localhost:${PORT}`);
  });
}

startServer();
