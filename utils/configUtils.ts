export const fetchPublicConfig = async () => {
    try {
        // 请求本地前端的 /api，Vite 代理会转发去 :3001/api/public/config
        const res = await fetch("/api/public/config");
        if (res.ok) {
            return await res.json();
        }
    } catch(e) {
        // fail silently
    }
    return null;
};
