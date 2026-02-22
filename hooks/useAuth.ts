import { useState, useEffect } from "react";
import { getUser, removeToken, removeUser, authFetch, setToken as saveTokenUtil, setUser as saveUserUtil } from "../utils/authUtils";

export const useAuth = () => {
  const [user, setUserState] = useState<any>(getUser());

  const logout = () => {
      removeToken();
      removeUser();
      setUserState(null);
  };

  const login = (userData: any, token: string) => {
      saveTokenUtil(token);
      saveUserUtil(userData);
      setUserState(userData);
  };

  const refreshUserData = async () => {
     try {
         const res = await authFetch("/user/me");
         if (res.ok) {
             const data = await res.json();
             setUserState(data);
             saveUserUtil(data);
         } else {
             logout();
         }
     } catch (e) {
         // silently fail
     }
  };

  useEffect(() => {
     if (user) refreshUserData();
     
     const handleUnauthorized = () => logout();
     window.addEventListener("UNAUTHORIZED_EVENT", handleUnauthorized);
     return () => window.removeEventListener("UNAUTHORIZED_EVENT", handleUnauthorized);
  }, []);

  return { user, logout, login, refreshUserData, setUserState };
};
