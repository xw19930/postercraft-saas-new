import React, { useState, useEffect } from "react";
import { KeySquare, Users, Settings, Database, Server, RefreshCw, ArrowLeft } from "lucide-react";
import { authFetch } from "../utils/authUtils";

const AdminPanel = () => {
  const [stats, setStats] = useState({ totalUsers: 0, totalPointsConsumed: 0 });
  const [cdKeyCount, setCdKeyCount] = useState(10);
  const [cdKeyValue, setCdKeyValue] = useState(1);
  const [generatedKeys, setGeneratedKeys] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const [users, setUsers] = useState<any[]>([]);
  const [sysConfig, setSysConfig] = useState<any>({});

  const loadData = async () => {
      try {
          const res1 = await authFetch("/admin/dashboard"); if (res1.ok) setStats(await res1.json());
          const res2 = await authFetch("/admin/users"); if (res2.ok) setUsers(await res2.json());
          const res3 = await authFetch("/admin/config"); if (res3.ok) setSysConfig(await res3.json());
      } catch (e) {
          console.error(e);
      }
  };

  useEffect(() => { loadData(); }, []);

  const handleGenerateKeys = async () => {
      setMsg("生成中...");
      const res = await authFetch("/admin/cdkeys/generate", {
         method: "POST", headers:{ "Content-Type": "application/json" },
         body: JSON.stringify({ count: Number(cdKeyCount), value: Number(cdKeyValue) })
      });
      if (res.ok) {
          const data = await res.json();
          setGeneratedKeys(data.keys);
          setMsg(data.message);
      } else {
          setMsg("生成卡密失败");
      }
  };
  
  // 💡 核心功能：统一保存配置项
  const handleUpdateConfig = async (key: string, value: any) => {
      const res = await authFetch("/admin/config", {
         method: "POST", headers:{ "Content-Type": "application/json" },
         // 这里如果传的是对象，后端会自动 JSON.stringify
         body: JSON.stringify({ key, value }) 
      });
      if (res.ok) {
          setMsg(`配置 [${key}] 更新成功！`);
          loadData();
      } else {
          setMsg(`配置 [${key}] 更新失败！`);
      }
      setTimeout(() => setMsg(""), 3000);
  };

  // 💡 辅助函数：校验并保存 JSON 格式的配置（API Key / 多语言）
  const saveJSONConfig = (key: string, elementId: string) => {
      try {
          const rawStr = (document.getElementById(elementId) as HTMLTextAreaElement).value;
          const parsedJson = JSON.parse(rawStr);
          handleUpdateConfig(key, parsedJson);
      } catch (e) {
          alert("JSON 格式错误，请检查括号和逗号是否匹配！");
      }
  };

  // 解析数据库里可能双重转义的 JSON 字符串展示给管理员
  const parseJsonForDisplay = (rawStr: string, defaultStr: string) => {
      if (!rawStr) return defaultStr;
      try {
          const parsed = JSON.parse(rawStr);
          if (typeof parsed === 'string') {
              return JSON.stringify(JSON.parse(parsed), null, 2);
          }
          return JSON.stringify(parsed, null, 2);
      } catch {
          return rawStr;
      }
  };

  // 初始化默认的 JSON 展示模板
  const currentApiKeysStr = parseJsonForDisplay(sysConfig.api_keys, "[\n  {\n    \"provider\": \"gemini\",\n    \"url\": \"https://generativelanguage.googleapis.com\",\n    \"key\": \"在此填入API_KEY\"\n  }\n]");
  const currentLangsStr = parseJsonForDisplay(sysConfig.system_languages, "[\n  { \"code\": \"zh\", \"name\": \"简体中文\" },\n  { \"code\": \"en\", \"name\": \"English\" }\n]");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-8">
       <div className="max-w-6xl mx-auto space-y-8">
           
           <div className="flex items-center justify-between">
              <h1 className="text-3xl font-bold flex items-center gap-3"><Server className="text-indigo-600"/> 商用版管理控制台</h1>
              <button onClick={() => window.location.href="/"} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 shadow-sm rounded-lg hover:bg-slate-50">
                  <ArrowLeft className="w-4 h-4"/> 返回前台
              </button>
           </div>
           
           {/* 统计数据 */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                 <div className="p-4 bg-blue-50 text-blue-600 rounded-xl"><Users className="w-8 h-8"/></div>
                 <div><p className="text-sm text-slate-500 font-medium">总注册用户</p>
                 <p className="text-3xl font-bold">{stats.totalUsers}</p></div>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                 <div className="p-4 bg-emerald-50 text-emerald-600 rounded-xl"><Database className="w-8 h-8"/></div>
                 <div><p className="text-sm text-slate-500 font-medium">总计消耗积分数</p>
                 <p className="text-3xl font-bold">{stats.totalPointsConsumed}</p></div>
              </div>
           </div>

           {msg ? <div className="p-4 bg-indigo-50 text-indigo-700 rounded-lg border border-indigo-100 font-medium animate-pulse">{msg}</div> : null}

           {/* 核心功能区 */}
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* 卡密生成器 */}
              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
                 <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><KeySquare className="w-5 h-5"/> CDKey 卡密生成器</h2>
                 <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                           <label className="block text-sm mb-1 font-medium">生成数量 (张):</label>
                           <input type="number" className="w-full p-2 border rounded-lg focus:ring-2 outline-none" value={cdKeyCount} onChange={e=>setCdKeyCount(e.target.value as any)}/>
                        </div>
                        <div>
                           <label className="block text-sm mb-1 font-medium">卡密面值 (Credits):</label>
                           <input type="number" className="w-full p-2 border rounded-lg focus:ring-2 outline-none" value={cdKeyValue} onChange={e=>setCdKeyValue(e.target.value as any)}/>
                        </div>
                    </div>
                    <button onClick={handleGenerateKeys} className="w-full py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-bold transition-colors">立即生成卡密</button>
                    
                    {generatedKeys.length > 0 ? (
                        <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                            <p className="text-sm font-semibold mb-2">最新生成的卡密 (请妥善保存):</p>
                            <textarea readOnly className="w-full text-xs font-mono p-3 border rounded-lg h-32 bg-white" value={generatedKeys.join("\n")} />
                        </div>
                    ) : null}
                 </div>
              </div>

              {/* 系统全局设置 */}
              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
                 <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Settings className="w-5 h-5"/> 系统动态配置</h2>
                 
                 <div className="space-y-6">
                     {/* 1. 公告栏 */}
                     <div className="space-y-2">
                         <label className="font-semibold block text-slate-700">站点顶部公告 (Announcement)</label>
                         <textarea className="w-full p-2 border rounded-lg focus:ring-2 outline-none text-sm bg-slate-50" 
                             defaultValue={sysConfig.announcement?.replace(/^"|"$/g, '') || ""}
                             id="inp_ann" 
                             placeholder="留空则不显示公告" />
                         <button onClick={()=>handleUpdateConfig("announcement", (document.getElementById("inp_ann") as HTMLInputElement).value)} className="px-4 py-1.5 bg-slate-800 text-white text-sm rounded hover:bg-slate-900 transition-colors">保存公告</button>
                     </div>

                     {/* 2. 发卡网和客服 (新加的) */}
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                         <div className="space-y-2">
                             <label className="font-semibold block text-blue-600">外链发卡网 (Shop URL)</label>
                             <input 
                                 type="text" 
                                 className="w-full p-2 border rounded-lg focus:ring-2 outline-none text-sm bg-blue-50/30" 
                                 defaultValue={sysConfig.shop_url?.replace(/^"|"$/g, '') || ""} 
                                 id="inp_shop_url" 
                                 placeholder="如: https://shop.com"
                             />
                             <button onClick={() => handleUpdateConfig("shop_url", (document.getElementById("inp_shop_url") as HTMLInputElement).value)} className="px-4 py-1.5 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors">保存发卡网</button>
                         </div>
                         <div className="space-y-2">
                             <label className="font-semibold block text-indigo-600">客服联系方式 (Contact Info)</label>
                             <input 
                                 type="text" 
                                 className="w-full p-2 border rounded-lg focus:ring-2 outline-none text-sm bg-indigo-50/30" 
                                 defaultValue={sysConfig.contact_info?.replace(/^"|"$/g, '') || ""} 
                                 id="inp_contact" 
                                 placeholder="如: 微信客服 xxx"
                             />
                             <button onClick={() => handleUpdateConfig("contact_info", (document.getElementById("inp_contact") as HTMLInputElement).value)} className="px-4 py-1.5 bg-indigo-600 text-white text-sm rounded hover:bg-indigo-700 transition-colors">保存联系方式</button>
                         </div>
                     </div>

                     {/* 3. 多语言支持 (新加的 JSON) */}
                     <div className="space-y-2 pt-4 border-t border-slate-100">
                         <label className="font-semibold block text-emerald-600">海报生成语言配置 (JSON Array)</label>
                         <textarea className="w-full font-mono p-3 border rounded-lg focus:ring-2 outline-none text-xs h-32 bg-emerald-50/30" 
                             defaultValue={currentLangsStr} 
                             id="inp_langs" />
                         <button onClick={()=>saveJSONConfig("system_languages", "inp_langs")} className="px-4 py-1.5 bg-emerald-600 text-white text-sm rounded hover:bg-emerald-700 transition-colors">保存多语言</button>
                     </div>

                     {/* 4. 底层 API Keys */}
                     <div className="space-y-2 pt-4 border-t border-slate-100">
                         <label className="font-semibold block text-rose-600">底层 AI 模型密钥 (API Keys JSON)</label>
                         <textarea className="w-full font-mono p-3 border rounded-lg focus:ring-2 outline-none text-xs h-32 bg-rose-50/30" 
                             defaultValue={currentApiKeysStr} 
                             id="inp_keys" />
                         <button onClick={()=>saveJSONConfig("api_keys", "inp_keys")} className="px-4 py-1.5 bg-rose-600 text-white text-sm rounded hover:bg-rose-700 transition-colors">保存密钥</button>
                     </div>
                 </div>
              </div>

           </div>
           
       </div>
    </div>
  );
};
export default AdminPanel;