import React, { useState } from "react";
import { X, KeySquare, Loader2, ExternalLink } from "lucide-react";
import { authFetch } from "../utils/authUtils";
import { useAuth } from "../hooks/useAuth";

// 💡 1. 增加 shopUrl 属性接收
interface RechargeModalProps {
  onClose: () => void;
  shopUrl?: string; 
}

const RechargeModal: React.FC<RechargeModalProps> = ({ onClose, shopUrl }) => {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const { refreshUserData } = useAuth(); 

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code) return setError("请输入有效的兑换码");
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await authFetch("/user/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code })
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || "兑换失败，请检查卡密是否正确或已过期");
      
      setSuccess(data.message);
      setCode("");
      refreshUserData(); 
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
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2"><KeySquare className="w-5 h-5"/> 充值中心</h2>
        </div>
        
        <form onSubmit={handleRedeem} className="p-6 space-y-4">
          {error && <div className="p-3 rounded-lg text-sm bg-red-50 text-red-600">{error}</div>}
          {success && <div className="p-3 rounded-lg text-sm bg-emerald-50 text-emerald-600">{success}</div>}
          
          <div>
            <div className="flex justify-between items-center mb-1">
                <label className="block text-sm font-medium text-slate-700">输入充值卡密 (CDKey)</label>
                
                {/* 💡 2. 动态渲染发卡网链接 */}
                {shopUrl && (
                    <a 
                      href={shopUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-xs text-blue-600 hover:text-blue-700 font-medium hover:underline flex items-center gap-1"
                    >
                      没有卡密？去购买 <ExternalLink className="w-3 h-3" />
                    </a>
                )}
            </div>
            
            <input 
                autoFocus 
                type="text" 
                value={code} 
                onChange={e=>setCode(e.target.value.toUpperCase())} 
                className="uppercase w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none transition-shadow font-mono" 
                placeholder="XXXX-XXXX-XXXX" 
            />
          </div>

          <button disabled={loading} type="submit" className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-medium transition-colors disabled:opacity-50">
            {loading ? <Loader2 className="w-5 h-5 animate-spin"/> : "立即充值"}
          </button>
        </form>
      </div>
    </div>
  );
};
export default RechargeModal;
