import React, { useState } from "react";
import { X, Lock, Mail, Loader2, MessageCircle } from "lucide-react";
import { authFetch } from "../utils/authUtils";
import { useAuth } from "../hooks/useAuth";

interface AuthModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ onClose, onSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return setError("请填写所有字段");
    setError("");
    setLoading(true);

    try {
      const endpoint = isLogin ? "/auth/login" : "/auth/register";
      // Send email instead of username
      const res = await authFetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }) 
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || "认证失败");
      
      if (!isLogin) {
          setIsLogin(true);
          setPassword("");
          setError("🎉 注册成功！赠送 10 积分已到账，请登录。");
          setLoading(false);
          return;
      }
      
      login(data.user, data.token);
      onSuccess();
    } catch (err: any) {
      setError(err.message === "User not found" ? "用户不存在" : err.message === "Invalid password" ? "密码错误" : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100] animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white relative">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                {isLogin ? "欢迎回来" : "创建账号"}
            </h2>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition-colors">
                <X className="w-5 h-5" />
            </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && (
            <div className={`p-3 rounded-xl text-sm font-medium text-center ${error.includes("🎉") ? "bg-green-50 text-green-600" : "bg-red-50 text-red-500"}`}>
              {error}
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">邮箱地址</label>
              <div className="relative group">
                 <Mail className="w-5 h-5 absolute left-3.5 top-3 text-slate-400 group-focus-within:text-indigo-500 transition-colors"/>
                 <input 
                    autoFocus 
                    type="email" 
                    value={email} 
                    onChange={e=>setEmail(e.target.value)} 
                    className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-medium text-slate-700" 
                    placeholder="name@example.com" 
                 />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">密码</label>
              <div className="relative group">
                 <Lock className="w-5 h-5 absolute left-3.5 top-3 text-slate-400 group-focus-within:text-indigo-500 transition-colors"/>
                 <input 
                    type="password" 
                    value={password} 
                    onChange={e=>setPassword(e.target.value)} 
                    className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-medium text-slate-700" 
                    placeholder="••••••••" 
                 />
              </div>
            </div>
          </div>

          <button disabled={loading} type="submit" className="w-full flex items-center justify-center gap-2 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transition-all disabled:opacity-70 disabled:cursor-not-allowed">
            {loading ? <Loader2 className="w-5 h-5 animate-spin"/> : (isLogin ? "立即登录" : "注册并领取积分")}
          </button>

          <div className="text-center">
            <p className="text-sm text-slate-500">
              {isLogin ? "还没有账号？ " : "已有账号？ "} 
              <button type="button" onClick={() => { setIsLogin(!isLogin); setError(""); }} className="text-indigo-600 font-bold hover:underline transition-colors">
                {isLogin ? "免费注册" : "直接登录"}
              </button>
            </p>
          </div>
        </form>

        <div className="bg-slate-50 p-4 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-400 flex items-center justify-center gap-1">
                <MessageCircle className="w-3 h-3" />
                遇到问题？联系客服微信：<span className="font-bold text-slate-600 select-all">PosterCraft_Support</span>
            </p>
        </div>
      </div>
    </div>
  );
};
export default AuthModal;
