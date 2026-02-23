# ====== Stage 1: Build Frontend ======
FROM node:20-alpine AS frontend-builder
WORKDIR /build/frontend
COPY package.json package-lock.json* ./
RUN npm install
COPY . .
RUN npm run build

# ====== Stage 2: Build & Start Backend ======
FROM node:20-alpine
WORKDIR /app

# 安装 Prisma 依赖的 OpenSSL
RUN apk add --no-cache openssl

# 准备后端运行环境
COPY backend/package.json backend/package-lock.json* ./
RUN npm install
COPY backend .

# 生成 Prisma Client
RUN npx prisma generate

# 复制前端编译出的 dist 文件到 /app/dist 目录下
# 这样 index.ts 里的 path.join(__dirname, "../dist") 就能生效
COPY --from=frontend-builder /build/frontend/dist ./dist

EXPOSE 3001

# 合并启动命令：等待数据库响应、同步结构（允许数据丢失以支持Schema变更）、启动服务
CMD ["sh", "-c", "sleep 5 && npx prisma db push --accept-data-loss && npm start"]