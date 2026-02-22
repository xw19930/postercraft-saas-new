import React, { useState } from "react";
import { X, KeySquare, Loader2 } from "lucide-react";
import { authFetch } from "../utils/authUtils";
import { useAuth } from "../hooks/useAuth";

interface RechargeModalProps {
  onClose: () => void;
}

const RechargeModal: React.FC<RechargeModalProps> = ({ onClose }) => {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const { refreshUserData } = useAuth(); // 刷新顶部的余额用

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code) return setError("Please enter a valid CDKey");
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
      
      if (!res.ok) throw new Error(data.error || "Failed to redeem");
      
      setSuccess(data.message);
      setCode("");
      refreshUserData(); // 通知全站更新现在的 credit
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
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2"><KeySquare className="w-5 h-5"/> Redeem Credits</h2>
        </div>
        
        <form onSubmit={handleRedeem} className="p-6 space-y-4">
          {error && <div className="p-3 rounded-lg text-sm bg-red-50 text-red-600">{error}</div>}
          {success && <div className="p-3 rounded-lg text-sm bg-emerald-50 text-emerald-600">{success}</div>}
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Enter your CDKey Code</label>
            <input autoFocus type="text" value={code} onChange={e=>setCode(e.target.value.toUpperCase())} className="uppercase w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none transition-shadow font-mono" placeholder="XXXX-XXXX-XXXX" />
          </div>

          <button disabled={loading} type="submit" className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-medium transition-colors disabled:opacity-50">
            {loading ? <Loader2 className="w-5 h-5 animate-spin"/> : "Redeem Now"}
          </button>
        </form>
      </div>
    </div>
  );
};
export default RechargeModal;
