import React, { useState, useEffect } from "react";
import { Coins, LogOut, User as UserIcon, Settings, ShieldAlert, HeadphonesIcon } from "lucide-react";
import logoUrl from "../logo/logo.png";
import { useAuth } from "../hooks/useAuth";
import AuthModal from "./AuthModal";
import RechargeModal from "./RechargeModal";

// 💡 1. 修改 Props 接口，去掉多语言，加上联系方式和发卡网
interface HeaderProps {
    onOpenSettings: () => void;
    contactInfo?: string;
    shopUrl?: string;
}

const Header: React.FC<HeaderProps> = ({ onOpenSettings, contactInfo, shopUrl }) => {
  const { user, logout } = useAuth();
  
  const [showAuth, setShowAuth] = useState(false);
  const [showRecharge, setShowRecharge] = useState(false);

  useEffect(() => {
     const handleAuthWindow = () => setShowAuth(true);
     const handleNoCredit = () => setShowRecharge(true);
     window.addEventListener("UNAUTHORIZED_EVENT", handleAuthWindow);
     window.addEventListener("OUT_OF_CREDITS_EVENT", handleNoCredit);
     return () => {
         window.removeEventListener("UNAUTHORIZED_EVENT", handleAuthWindow);
         window.removeEventListener("OUT_OF_CREDITS_EVENT", handleNoCredit);
     }
  }, []);

  return (
    <>
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white w-10 h-10 rounded-lg shadow-sm border border-slate-200 overflow-hidden flex items-center justify-center">
              <img src={logoUrl} alt="PosterCraft AI" className="w-12 h-12 object-contain -ml-1" />
            </div>
            <h1 className="font-bold text-xl tracking-tight text-slate-900">PosterCraft AI 商用版</h1>
          </div>

          <div className="flex items-center gap-4">
            
            {/* 💡 2. 新增：动态显示客服联系方式 */}
            {contactInfo && (
                <div className="hidden md:flex items-center gap-1.5 text-sm font-medium text-slate-500 mr-2 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
                    <HeadphonesIcon className="w-4 h-4 text-indigo-400" />
                    {contactInfo}
                </div>
            )}

            {user ? (
                <div className="flex items-center gap-3">
                    {/* 用户名与资产显示 */}
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200">
                        <UserIcon className="w-4 h-4 text-slate-400"/>
                        {user.username}
                        <span className="mx-1 text-slate-300">|</span>
                        <Coins className="w-4 h-4 text-amber-500"/>
                        <span className={user.credits > 0 ? "text-amber-600" : "text-red-500"}>
                           {user.credits} <span className="text-xs font-normal opacity-70">Credits</span>
                        </span>
                    </span>

                    <button onClick={() => setShowRecharge(true)} className="px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-800 text-sm font-medium rounded-full transition-colors">
                        充值
                    </button>

                    {user.role === "ADMIN" && (
                         <a href="/admin" target="_blank" className="flex items-center gap-1 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-sm font-medium rounded-full transition-colors">
                            <ShieldAlert className="w-4 h-4"/> 控制台
                         </a>
                    )}

                    <button onClick={logout} className="p-1.5 text-slate-400 hover:text-red-500 transition-colors" title="退出登录">
                       <LogOut className="w-5 h-5"/>
                    </button>
                </div>
            ) : (
                <div className="flex items-center gap-3">
                    <button onClick={() => setShowAuth(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-sm font-bold transition-all">
                       登录 / 注册试用
                    </button>
                    <button onClick={onOpenSettings} className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
                       <Settings className="w-5 h-5"/>
                    </button>
                </div>
            )}
            
          </div>
        </div>
      </header>
      
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} onSuccess={() => setShowAuth(false)} />}
      
      {/* 💡 3. 把 shopUrl 传给充值弹窗 */}
      {showRecharge && <RechargeModal onClose={() => setShowRecharge(false)} shopUrl={shopUrl} />}
    </>
  );
};

export default Header;
