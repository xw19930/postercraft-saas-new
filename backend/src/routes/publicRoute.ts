// backend/src/routes/publicRoute.ts
import { Router, Response, Request } from "express";
import prisma from "../utils/prisma";

const router = Router();

router.get("/config", async (req: Request, res: Response) => {
    try {
        const configs = await prisma.systemConfig.findMany({
            where: {
                // 💡 修改点 1：把新加的两个 key 放进白名单
                key: {
                    in: ["system_languages", "announcement", "shop_url", "contact_info"] 
                }
            }
        });
        
        const configMap = configs.reduce((acc, curr) => ({ ...acc, [curr.key]: curr.value }), {} as Record<string, string>);
        
        let languages = [];
        try {
            languages = configMap["system_languages"] 
                ? JSON.parse(configMap["system_languages"]) 
                : [
                    { code: "zh", name: "简体中文" },
                    { code: "en", name: "English" }
                  ];
        } catch (e) {
            languages = [{ code: "zh", name: "简体中文" }, { code: "en", name: "English" }];
        }

        res.json({
            languages,
            // 💡 修改点 2：抹除数据库存 JSON 带来的多余双引号，并下发给前端
            announcement: configMap["announcement"]?.replace(/^"|"$/g, '') || "",
            shop_url: configMap["shop_url"]?.replace(/^"|"$/g, '') || "",
            contact_info: configMap["contact_info"]?.replace(/^"|"$/g, '') || ""
        });
    } catch (error) {
        res.status(500).json({ error: "Failed to load public config." });
    }
});

export default router;