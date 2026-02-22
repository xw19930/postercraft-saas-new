import prisma from "../utils/prisma";

async function main() {
    const defaultLangs = [
        { code: "zh", name: "简体中文" },
        { code: "en", name: "English" },
        { code: "ja", name: "日本語 (日语)" },
        { code: "ko", name: "한국어 (韩语)" },
        { code: "es", name: "Español (西班牙语)" },
        { code: "ms", name: "Bahasa Melayu (马来语)" },
        { code: "th", name: "ไทย (泰语)" },
        { code: "vi", name: "Tiếng Việt (越南语)" },
    ];

    await prisma.systemConfig.upsert({
        where: { key: "system_languages" },
        update: { value: JSON.stringify(defaultLangs) },
        create: { key: "system_languages", value: JSON.stringify(defaultLangs) }
    });
    
    // 初始化一条公告
    await prisma.systemConfig.upsert({
        where: { key: "announcement" },
        update: {},
        create: { key: "announcement", value: "欢迎使用 PosterCraft AI 商用出图版。注册即送 10 个免费图点！" }
    });

    console.log("Database initialized with multilang configuration successfully!");
}

main().catch(console.error).finally(() => prisma.$disconnect());

