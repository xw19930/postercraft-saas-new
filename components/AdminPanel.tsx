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
      setMsg("Generating...");
      const res = await authFetch("/admin/cdkeys/generate", {
         method: "POST", headers:{ "Content-Type": "application/json" },
         body: JSON.stringify({ count: Number(cdKeyCount), value: Number(cdKeyValue) })
      });
      if (res.ok) {
          const data = await res.json();
          setGeneratedKeys(data.keys);
          setMsg(data.message);
      } else {
          setMsg("Error generating keys.");
      }
  };
  
  const handleUpdateConfig = async (key: string, valueStr: string) => {
      const res = await authFetch("/admin/config", {
         method: "POST", headers:{ "Content-Type": "application/json" },
         body: JSON.stringify({ key, value: valueStr }) // 我们在后端支持字符串或json对象
      });
      if (res.ok) {
          setMsg("Config updated successfully!");
          loadData();
      }
  };

  const currentApiKeysStr = sysConfig.api_keys || "[]";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-8">
       <div className="max-w-6xl mx-auto space-y-8">
           
           <div className="flex items-center justify-between">
              <h1 className="text-3xl font-bold flex items-center gap-3"><Server className="text-indigo-600"/> Commercial Admin Dashboard</h1>
              <button onClick={() => window.location.href="/"} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 shadow-sm rounded-lg hover:bg-slate-50">
                  <ArrowLeft className="w-4 h-4"/> Back to App
              </button>
           </div>
           
           {/* Stats */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                 <div className="p-4 bg-blue-50 text-blue-600 rounded-xl"><Users className="w-8 h-8"/></div>
                 <div><p className="text-sm text-slate-500 font-medium">Total Users</p>
                 <p className="text-3xl font-bold">{stats.totalUsers}</p></div>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                 <div className="p-4 bg-emerald-50 text-emerald-600 rounded-xl"><Database className="w-8 h-8"/></div>
                 <div><p className="text-sm text-slate-500 font-medium">Gross Images / Points Consumed</p>
                 <p className="text-3xl font-bold">{stats.totalPointsConsumed}</p></div>
              </div>
           </div>

           {msg ? <div className="p-4 bg-indigo-50 text-indigo-700 rounded-lg border border-indigo-100">{msg}</div> : null}

           {/* Core Functions */}
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* CDKey Mgmt */}
              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
                 <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><KeySquare className="w-5 h-5"/> CDKey Generator</h2>
                 <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                           <label className="block text-sm mb-1">Count to generate:</label>
                           <input type="number" className="w-full p-2 border rounded-lg focus:ring-2 outline-none" value={cdKeyCount} onChange={e=>setCdKeyCount(e.target.value as any)}/>
                        </div>
                        <div>
                           <label className="block text-sm mb-1">Value (Credits per key):</label>
                           <input type="number" className="w-full p-2 border rounded-lg focus:ring-2 outline-none" value={cdKeyValue} onChange={e=>setCdKeyValue(e.target.value as any)}/>
                        </div>
                    </div>
                    <button onClick={handleGenerateKeys} className="w-full py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium">Generate CDKeys</button>
                    
                    {generatedKeys.length > 0 ? (
                        <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                            <p className="text-sm font-semibold mb-2">Latest Generated Keys:</p>
                            <textarea readOnly className="w-full text-xs font-mono p-2 border rounded h-32" value={generatedKeys.join("\n")} />
                            <span className="text-xs text-slate-500">Copy/Save this list securelly.</span>
                        </div>
                    ) : null}
                 </div>
              </div>

              {/* System Configs */}
              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
                 <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Settings className="w-5 h-5"/> System Settings</h2>
                 
                 <div className="space-y-6">
                     {/* Public Announcement */}
                     <div className="space-y-2">
                         <label className="font-semibold block">Site Announcement Bar</label>
                         <textarea className="w-full p-2 border rounded-lg focus:ring-2 outline-none text-sm" 
                             defaultValue={sysConfig.announcement}
                             id="inp_ann" />
                         <button onClick={()=>handleUpdateConfig("announcement", (document.getElementById("inp_ann") as HTMLInputElement).value)} className="px-4 py-1.5 bg-slate-800 text-white text-sm rounded hover:bg-slate-900">Update</button>
                     </div>

                     <hr/>
                     {/* Hidden API Keys JSON */}
                     <div className="space-y-2">
                         <label className="font-semibold block">Target Backend AI Core & API Keys (JSON Array)</label>
                         <textarea className="w-full font-mono p-2 border rounded-lg focus:ring-2 outline-none text-xs h-24" 
                             defaultValue={currentApiKeysStr} 
                             id="inp_keys" />
                         <button onClick={()=>{
                             try { JSON.parse((document.getElementById("inp_keys") as HTMLInputElement).value) } 
                             catch { alert("Invalid JSON!"); return; }
                             handleUpdateConfig("api_keys", (document.getElementById("inp_keys") as HTMLInputElement).value);
                         }} className="px-4 py-1.5 bg-slate-800 text-white text-sm rounded hover:bg-slate-900">Save Keys</button>
                         <p className="text-xs text-slate-500">{'Valid format: [{ "provider": "gemini", "url": "...", "key": "..." }]'}</p>
                     </div>
                 </div>
              </div>

           </div>
           
       </div>
    </div>
  );
};
export default AdminPanel;