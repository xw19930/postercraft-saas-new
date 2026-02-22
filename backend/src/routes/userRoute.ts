import { Router, Response } from "express";
import prisma from "../utils/prisma";
import bcrypt from "bcryptjs";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();
router.use(authenticate);

// ????????????????
router.get("/me", async (req: AuthRequest, res: Response) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user?.id },
            select: { id: true, username: true, credits: true, role: true, createdAt: true }
        });
        res.json(user);
    } catch {
        res.status(500).json({ error: "Failed to fetch user data" });
    }
});

// ???? (????)
router.post("/redeem", async (req: AuthRequest, res: Response) => {
    const { code } = req.body;
    if (!code) return res.status(400).json({ error: "No code provided" });

    try {
        const result = await prisma.$transaction(async (tx) => {
            const cdkey = await tx.cDKey.findUnique({ where: { code } });
            if (!cdkey) throw new Error("Invalid CDKey");
            if (cdkey.status !== "AVAILABLE") throw new Error("CDKey has already been used or revoked");

            // 1. ?? cdkey ??
            await tx.cDKey.update({
                where: { id: cdkey.id },
                data: { status: "USED", userId: req.user?.id, usedAt: new Date() }
            });

            // 2. ?????
            const user = await tx.user.update({
                where: { id: req.user?.id },
                data: { credits: { increment: cdkey.value } }
            });

            return { value: cdkey.value, newCredits: user.credits };
        });

        res.json({ message: `Success. Redeemed ${result.value} credits.`, currentCredits: result.newCredits });
    } catch (error: any) {
        res.status(400).json({ error: error.message || "Redeem failed" });
    }
});

// ???????
router.put("/password", async (req: AuthRequest, res: Response) => {
    const { oldPassword, newPassword } = req.body;
    try {
        const user = await prisma.user.findUnique({ where: { id: req.user?.id } });
        if (!user) return res.status(404).json({ error: "User not found" });

        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) return res.status(401).json({ error: "Old password is wrong" });
        
        const hash = await bcrypt.hash(newPassword, 10);
        await prisma.user.update({ where: { id: user.id }, data: { password: hash } });
        
        res.json({ message: "Password updated successfully" });
    } catch (error) {
        res.status(500).json({ error: "Failed to update password" });
    }
});

// ?????????
router.get("/logs", async (req: AuthRequest, res: Response) => {
    try {
        const logs = await prisma.usageLog.findMany({
            where: { userId: req.user?.id },
            orderBy: { createdAt: "desc" },
            take: 20
        });
        res.json(logs);
    } catch {
        res.status(500).json({ error: "Failed to load logs" });
    }
});

export default router;

