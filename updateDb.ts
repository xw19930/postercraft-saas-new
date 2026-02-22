
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
async function main() {
   const current = await prisma.systemConfig.findUnique({where: {key: "announcement"}});
   if (current && current.value.includes("ImagineKV")) {
        await prisma.systemConfig.update({
            where: {key: "announcement"},
            data: {value: current.value.replace("ImagineKV", "PosterCraft AI")}
        });
        console.log("DB Updated the name!");
   }
}
main().catch(console.error).finally(()=>prisma.$disconnect());

