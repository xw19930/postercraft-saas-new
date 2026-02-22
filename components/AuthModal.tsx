import React, { useState } from "react";
import { X, Lock, User, Loader2 } from "lucide-react";
import { authFetch } from "../utils/authUtils";
import { useAuth } from "../hooks/useAuth";

interface AuthModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ onClose, onSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth(); // 使用我们的 hook 保存全局账号状态

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return setError("Please fill in all fields");
    setError("");
    setLoading(true);

    try {
      const endpoint = isLogin ? "/auth/login" : "/auth/register";
      const res = await authFetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || "Authentication failed");
      
      if (!isLogin) {
          // 注册成功后自动帮他切去登录
          setIsLogin(true);
          setPassword("");
          setError("🎉 Registration successful! 10 Credits awarded. Please log in.");
          setLoading(false);
          return;
      }
      
      login(data.user, data.token);
      onSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
      <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-xl">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 relative">
            <button onClick={onClose} className="absolute right-4 top-4 text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            <h2 className="text-lg font-bold text-slate-800">{isLogin ? "Log in to PosterCraft AI" : "Create an Account"}</h2>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className={"p-3 rounded-lg text-sm "}>
              {error}
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
              <div className="relative">
                 <User className="w-5 h-5 absolute left-3 top-2.5 text-slate-400"/>
                 <input autoFocus type="text" value={username} onChange={e=>setUsername(e.target.value)} className="w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow" placeholder="Enter username" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <div className="relative">
                 <Lock className="w-5 h-5 absolute left-3 top-2.5 text-slate-400"/>
                 <input type="password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow" placeholder="Enter password" />
              </div>
            </div>
          </div>

          <button disabled={loading} type="submit" className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50">
            {loading ? <Loader2 className="w-5 h-5 animate-spin"/> : (isLogin ? "Sign In" : "Sign Up")}
          </button>

          <p className="text-center text-sm text-slate-500 mt-4">
            {isLogin ? "Don't have an account? " : "Already have an account? "} 
            <button type="button" onClick={() => { setIsLogin(!isLogin); setError(""); }} className="text-blue-600 font-medium hover:underline">
              {isLogin ? "Sign up for free" : "Log in"}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
};
export default AuthModal;
