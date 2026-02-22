import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";

import authRouter from "./routes/authRoute";
import adminRouter from "./routes/adminRoute";
import userRouter from "./routes/userRoute";
import aiRouter from "./routes/aiRoute";
import publicRouter from "./routes/publicRoute";

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// API 路由
app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api/user", userRouter);
app.use("/api/generate", aiRouter);
app.use("/api/public", publicRouter);

/**
 * 核心修复：动态获取静态文件路径
 * 无论是在 /app/dist 还是根目录 /dist，这种写法最稳妥
 */
const distPath = path.resolve(process.cwd(), "dist");
app.use(express.static(distPath));

// 处理 SPA 路由回退
app.get(/.*/, (req, res) => {
    // 拦截 API 404，防止返回 HTML 导致 JSON 解析报错
    if (req.path.startsWith('/api')) {
        return res.status(404).json({ error: "API Endpoint not found" });
    }
    
    const indexPath = path.join(distPath, "index.html");
    res.sendFile(indexPath, (err) => {
        if (err) {
            console.error("Cannot find index.html at:", indexPath);
            res.status(404).send("Frontend build files not found. Please check Docker COPY paths.");
        }
    });
});

app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});