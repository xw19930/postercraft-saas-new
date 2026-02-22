export const getToken = () => localStorage.getItem("auth_token");

export const setToken = (token: string) =>
  localStorage.setItem("auth_token", token);

export const removeToken = () =>
  localStorage.removeItem("auth_token");

export const getUser = () => {
  const user = localStorage.getItem("auth_user");
  if (!user) return null;
  try {
    return JSON.parse(user);
  } catch {
    return null;
  }
};

export const setUser = (user: any) =>
  localStorage.setItem("auth_user", JSON.stringify(user));

export const removeUser = () =>
  localStorage.removeItem("auth_user");

// 使用 vite proxy，所以前端统一走 /api
export const BACKEND_URL = "/api";

export const authFetch = async (
  url: string,
  options: RequestInit = {}
) => {
  const token = getToken();
  const headers = new Headers(options.headers || {});

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  // 自动补全 /api 前缀（用于生产构建）
  let finalUrl = url;

  if (!url.startsWith("http") && !url.startsWith("/api")) {
    finalUrl = `/api${url.startsWith("/") ? url : `/${url}`}`;
  }

  const res = await fetch(finalUrl, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    removeToken();
    removeUser();
    window.dispatchEvent(new CustomEvent("UNAUTHORIZED_EVENT"));
  }

  if (res.status === 402) {
    window.dispatchEvent(new CustomEvent("OUT_OF_CREDITS_EVENT"));
  }

  return res;
};