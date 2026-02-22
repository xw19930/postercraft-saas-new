import { Router, Response } from "express";
import prisma from "../utils/prisma";
import axios from "axios";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();
router.use(authenticate);

// ?????????????
// ????? Gemini ???????????????: POST /api/generate
router.post("/", async (req: AuthRequest, res: Response) => {
    const COST_PER_GENERATION = 1;
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    try {
        // ========== 1. ?????????? ==========
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user || user.credits < COST_PER_GENERATION) {
             return res.status(402).json({ error: "Insufficient credits. Please recharge." });
        }

        // ========== 2. ???????????????? API Key ??? ========== 
        const configs = await prisma.systemConfig.findMany();
        const configMap = configs.reduce((acc, curr) => ({ ...acc, [curr.key]: curr.value }), {} as Record<string, string>);
        
        let apiKeysSetting = [];
        try {
            apiKeysSetting = JSON.parse(configMap["api_keys"] || "[]");
        } catch(e) {}
        
        // ??????????????key????????????????????
        const apiKey = apiKeysSetting[0]?.key || process.env.GEMINI_API_KEY; 
        const baseUrl = apiKeysSetting[0]?.url || "https://generativelanguage.googleapis.com";
        const modelProvider = apiKeysSetting[0]?.provider || "gemini";
        
        if (!apiKey) {
             return res.status(500).json({ error: "System API Keys not configured. Please contact admin." });
        }

        // ========== 3. ?????????? (????) ==========
        // ????????? PosterCraft AI ??? body ??????????? url
        // ???? Gemini API format:
        const { endpoint_path, ...clientPayload } = req.body; // ??????????????? path ???
        const finalUrl = `${baseUrl}${endpoint_path || "/v1beta/models/gemini-pro:generateContent"}?key=${apiKey}`;

        // ??? stream ? ?? json ??
        const apiResponse = await axios({
            method: "POST",
            url: finalUrl,
            headers: {
                // ??? openai ????? header??? gemini ??? URL ?? key
                "Content-Type": "application/json",
                ...(modelProvider === "openai" ? { "Authorization": `Bearer ${apiKey}` } : {})
            },
            data: clientPayload,         // ?????? requestPayload ??
            responseType: "stream"       // ??????
        });
        
        // ========== 4. ?????? ==========
        // ????????????????????? 4xx???????????
        await prisma.$transaction(async (tx) => {
             await tx.user.update({
                  where: { id: userId },
                  data: { credits: { decrement: COST_PER_GENERATION } }
             });
             await tx.usageLog.create({
                  data: {
                       userId: userId,
                       type: "IMAGE_GENERATE",
                       amount: COST_PER_GENERATION,
                       details: JSON.stringify({ provider: modelProvider })
                  }
             });
        });

        // ========== 5. ??/?????????? ==========
        // ? axios ????????? express res
        res.setHeader("Content-Type", apiResponse.headers["content-type"] || "application/json");
        apiResponse.data.pipe(res);

    } catch (error: any) {
        // axios error
        console.error("AI Proxy Error:", error.response?.data || error.message);
        res.status(500).json({ error: "AI proxy request failed.", details: error.message });
    }
});

export default router;

