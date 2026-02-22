import { Router, Response } from "express";
import prisma from "../utils/prisma";
import crypto from "crypto";
import { authenticate, requireAdmin, AuthRequest } from "../middleware/auth";

const router = Router();
router.use(authenticate, requireAdmin);

// ??????
router.post("/cdkeys/generate", async (req: AuthRequest, res: Response) => {
  const { count, value } = req.body;
  if (!count || !value || count <= 0 || value <= 0) {
    return res.status(400).json({ error: "Invalid count or value." });
  }

  try {
    const keysToCreate = Array.from({ length: count }).map(() => ({
      code: crypto.randomBytes(8).toString("hex").toUpperCase(),
      value: parseInt(value as string),
    }));

    await prisma.cDKey.createMany({ data: keysToCreate });
    res.json({ message: `Successfully generated ${count} keys.`, keys: keysToCreate.map(k => k.code) });
  } catch (error) {
    res.status(500).json({ error: "Generation failed." });
  }
});

// ?????????????
router.get("/dashboard", async (req: AuthRequest, res: Response) => {
  try {
    const totalUsers = await prisma.user.count();
    const totalUsage = await prisma.usageLog.aggregate({
      _sum: { amount: true }
    });
    
    res.json({
        totalUsers,
        totalPointsConsumed: totalUsage._sum.amount || 0
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to load dashboard data." });
  }
});

// ??????????????
router.get("/users", async (req: AuthRequest, res: Response) => {
  try {
    const users = await prisma.user.findMany({ select: { id: true, username: true, credits: true, role: true, createdAt: true } });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: "Failed to load users." });
  }
});

router.put("/users/:id", async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { credits, password } = req.body;
  
  const updateData: any = {};
  if (credits !== undefined) updateData.credits = parseInt(credits);
  if (password) {
      const bcrypt = require("bcryptjs");
      updateData.password = await bcrypt.hash(password, 10);
  }

  try {
    const user = await prisma.user.update({ where: { id: parseInt(id as string) }, data: updateData });
    res.json({ message: "User updated", user: { id: user.id, credits: user.credits } });
  } catch (error) {
    res.status(500).json({ error: "Update failed." });
  }
});

// ???????? (CRUD)
router.get("/config", async (req: AuthRequest, res: Response) => {
  try {
    const configs = await prisma.systemConfig.findMany();
    // ?????? { "api_key": "xxx", "announcement": "..." }
    const configMap = configs.reduce((acc, curr) => ({ ...acc, [curr.key]: curr.value }), {});
    res.json(configMap);
  } catch (error) {
    res.status(500).json({ error: "Failed to read config" });
  }
});

router.post("/config", async (req: AuthRequest, res: Response) => {
  const { key, value } = req.body;
  try {
    await prisma.systemConfig.upsert({
      where: { key },
      update: { value: JSON.stringify(value) },
      create: { key, value: JSON.stringify(value) },
    });
    res.json({ message: "Config saved" });
  } catch (error) {
     res.status(500).json({ error: "Failed to save config" });
  }
});

export default router;

