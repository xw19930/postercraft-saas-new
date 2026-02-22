import { Router, Response, Request } from "express";
import prisma from "../utils/prisma";

const router = Router();

// 暴露给全站不需要登录就可以读取的配置，比如 "支持的多语言"、"站点公告" 等
router.get("/config", async (req: Request, res: Response) => {
    try {
        const configs = await prisma.systemConfig.findMany({
            where: {
                key: {
                    in: ["system_languages", "announcement"] 
                }
            }
        });
        
        const configMap = configs.reduce((acc, curr) => ({ ...acc, [curr.key]: curr.value }), {} as Record<string, string>);
        
        let languages = [];
        try {
            // 如果数据库没配，下发默认支持的这几个语言 (包含你的要求)
            languages = configMap["system_languages"] 
                ? JSON.parse(configMap["system_languages"]) 
                : [
                    { code: "zh", name: "简体中文" },
                    { code: "en", name: "English" },
                    { code: "ja", name: "日本語 (日语)" },
                    { code: "ko", name: "한국어 (韩语)" },
                    { code: "es", name: "Español (西班牙语)" },
                    { code: "ms", name: "Bahasa Melayu (马来语)" },
                    { code: "th", name: "ไทย (泰语)" },
                    { code: "vi", name: "Tiếng Việt (越南语)" }
                  ];
        } catch (e) {
            languages = [{ code: "zh", name: "简体中文" }, { code: "en", name: "English" }];
        }

        res.json({
            languages,
            announcement: configMap["announcement"] || ""
        });
    } catch (error) {
        res.status(500).json({ error: "Failed to load public config." });
    }
});

export default router;

