import React, { useState } from 'react';
import { 
  Key, 
  Plus, 
  Trash2, 
  Eye, 
  EyeOff, 
  Copy, 
  Check, 
  Info, 
  ShieldAlert, 
  UserCheck, 
  Settings
} from 'lucide-react';
import { ApiKey } from '../types';

export default function ApiKeysView() {
  const [keys, setKeys] = useState<ApiKey[]>([
    {
      id: "key-1",
      name: "Default Sandbox Dev Token",
      key: "ais_dev_sk_8f7b2c9a1d4e0f3a6b5c9d2e1f4a0b3c",
      prefix: "ais_dev_sk_8f7b...",
      created: "2026-06-12",
      lastUsed: "4 minutes ago",
      scopes: ["read", "write"],
      status: "active"
    },
    {
      id: "key-2",
      name: "CI/CD Deployment pipeline",
      key: "ais_dev_sk_9d8e7c6b5a4f3e2d1c0b9a8f7e6d5c4b",
      prefix: "ais_dev_sk_9d8e...",
      created: "2026-05-24",
      lastUsed: "2 hours ago",
      scopes: ["read", "write", "admin"],
      status: "active"
    }
  ]);

  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);
  const [revealKeyId, setRevealKeyId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  
  // Create Key Form State
  const [newName, setNewName] = useState("");
  const [scopes, setScopes] = useState<'read' | 'write' | 'admin'[]>(["read"]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKeyId(id);
    setTimeout(() => setCopiedKeyId(null), 2000);
  };

  const handleToggleReveal = (id: string) => {
    setRevealKeyId(revealKeyId === id ? null : id);
  };

  const handleRevoke = (id: string) => {
    if (confirm("Are you sure you want to revoke this API key? This cannot be undone and any pipeline relying on it will immediately fail.")) {
      setKeys(prev => prev.filter(k => k.id !== id));
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    // Generate random mock key
    const randomHex = Array.from({length: 32}, () => Math.floor(Math.random()*16).toString(16)).join('');
    const fullKey = `ais_dev_sk_${randomHex}`;
    
    const newKeyItem: ApiKey = {
      id: `key-${Date.now()}`,
      name: newName.trim(),
      key: fullKey,
      prefix: `${fullKey.substring(0, 14)}...`,
      created: new Date().toISOString().split('T')[0],
      lastUsed: "Never",
      scopes: scopes,
      status: "active"
    };

    setKeys(prev => [...prev, newKeyItem]);
    setNewName("");
    setScopes(["read"]);
    setShowCreateForm(false);
  };

  const toggleScope = (scope: 'read' | 'write' | 'admin') => {
    if (scopes.includes(scope)) {
      if (scopes.length > 1) {
        setScopes(prev => prev.filter(s => s !== scope));
      }
    } else {
      setScopes(prev => [...prev, scope]);
    }
  };

  return (
    <div id="api-keys-view" className="space-y-6">
      {/* Overview Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex gap-3.5 items-start">
          <div className="p-2.5 bg-indigo-50 rounded-lg text-indigo-500 border border-indigo-100 mt-0.5">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Node API Security Keys</h3>
            <p className="text-xs text-slate-400 max-w-xl leading-relaxed mt-0.5">
              Authenticate requests to your AIS application container backend. All keys are encrypted at rest and must be transferred exclusively over secure TLS HTTPS connections.
            </p>
          </div>
        </div>

        <button
          id="btn-trigger-add-key"
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-lg border border-indigo-700 flex items-center gap-2 cursor-pointer transition-colors w-full md:w-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          Generate API Key
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* API Keys Table (Left Container) */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center shrink-0">
            <span className="text-sm font-semibold text-slate-800">Active API Keys</span>
            <span className="text-xs font-mono font-medium text-slate-400">{keys.length} key(s) active</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#FAFBFD] border-b border-slate-100">
                <tr>
                  <th className="px-6 py-3.5 text-[10px] uppercase font-bold text-slate-400">Name / Prefix</th>
                  <th className="px-6 py-3.5 text-[10px] uppercase font-bold text-slate-400">Allowed Scopes</th>
                  <th className="px-6 py-3.5 text-[10px] uppercase font-bold text-slate-400">Created / Last Used</th>
                  <th className="px-6 py-3.5 text-[10px] uppercase font-bold text-slate-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {keys.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/40 transition-colors">
                    <td className="px-6 py-4">
                      <div className="space-y-1.5 max-w-xs">
                        <p className="text-xs font-semibold text-slate-800">{item.name}</p>
                        
                        {/* Token display panel */}
                        <div className="flex gap-1.5 items-center bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded px-2.5 py-1 w-fit transition-colors">
                          <code className="text-[11px] font-mono font-medium text-slate-600 select-all">
                            {revealKeyId === item.id ? item.key : item.prefix}
                          </code>
                          <button
                            id={`btn-reveal-${item.id}`}
                            onClick={() => handleToggleReveal(item.id)}
                            title={revealKeyId === item.id ? "Hide key" : "Reveal full secret key"}
                            className="text-slate-400 hover:text-slate-600 cursor-pointer p-0.5 rounded"
                          >
                            {revealKeyId === item.id ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            id={`btn-copy-${item.id}`}
                            onClick={() => handleCopy(item.id, item.key)}
                            title="Copy target key to clipboard"
                            className="text-slate-400 hover:text-slate-600 cursor-pointer p-0.5 rounded"
                          >
                            {copiedKeyId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {item.scopes.map((sc) => (
                          <span 
                            key={sc} 
                            className={`px-1.5 py-0.5 rounded text-[9px] uppercase font-bold border ${
                              sc === 'admin' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                              sc === 'write' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' :
                              'bg-slate-100 text-slate-600 border-slate-200'
                            }`}
                          >
                            {sc}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-xs space-y-1">
                        <p className="text-slate-500">Created: <strong className="font-mono text-slate-600">{item.created}</strong></p>
                        <p className="text-slate-400 text-[11px]">Used: <strong className="font-medium text-slate-500">{item.lastUsed}</strong></p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        id={`btn-revoke-${item.id}`}
                        onClick={() => handleRevoke(item.id)}
                        className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 border border-slate-150 hover:border-rose-200 p-2 rounded-lg cursor-pointer transition-colors"
                        title="Revoke and delete API token"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Generate / Form Card / Security checklist (Right Container) */}
        <div className="lg:col-span-4 space-y-6">
          {showCreateForm && (
            <div id="add-key-form-card" className="bg-white rounded-xl border border-indigo-500 shadow-md shadow-indigo-600/5 p-5 space-y-4 animate-in fade-in slide-in-from-top duration-300">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-indigo-600 uppercase tracking-widest font-sans">New Credential Parameters</span>
                <button 
                  onClick={() => setShowCreateForm(false)} 
                  className="text-slate-400 hover:text-slate-600 cursor-pointer font-bold text-xs"
                >
                  Close
                </button>
              </div>

              <form onSubmit={handleCreate} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-500 block">Credential Name</label>
                  <input
                    id="input-new-key-name"
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Analytics Logger Token"
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-500 block">Allowed Permissions / Scopes</label>
                  <div className="space-y-1.5 pt-1">
                    {(['read', 'write', 'admin'] as const).map((scOpt) => {
                      const isSelected = scopes.includes(scOpt);
                      return (
                        <button
                          key={scOpt}
                          type="button"
                          onClick={() => toggleScope(scOpt)}
                          className={`w-full text-left px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center justify-between cursor-pointer transition-colors ${
                            isSelected 
                              ? 'bg-indigo-50 border-indigo-400 text-indigo-700' 
                              : 'bg-white border-slate-205 text-slate-505 hover:bg-slate-50'
                          }`}
                        >
                          <span className="capitalize">{scOpt} Access</span>
                          {isSelected && <span className="text-[10px] text-indigo-600 font-mono">ACTIVE</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  id="btn-confirm-add-key"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs py-2 rounded-lg border border-indigo-700 shadow-sm transition-colors cursor-pointer"
                >
                  Generate Secret Token
                </button>
              </form>
            </div>
          )}

          {/* Security Best Practices Callouts */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h4 className="text-xs uppercase font-bold text-slate-500 tracking-wider">Access Best Practices</h4>
            
            <div className="space-y-3.5">
              <div className="flex gap-3 text-xs leading-normal">
                <ShieldAlert className="w-4.5 h-4.5 text-rose-500 shrink-0 mt-0.5" />
                <p className="text-slate-500">
                  <strong className="text-slate-700 block font-semibold mb-0.5">Never lease wildcards</strong>
                  Limit scope constraints to the minimum access required by the secondary ingestion pipeline.
                </p>
              </div>

              <div className="flex gap-3 text-xs leading-normal">
                <UserCheck className="w-4.5 h-4.5 text-emerald-500 shrink-0 mt-0.5" />
                <p className="text-slate-500">
                  <strong className="text-slate-700 block font-semibold mb-0.5">Revoke stale credentials</strong>
                  Periodically rotate keys. Revoke staging pipeline tokens when testing activities are wrapped.
                </p>
              </div>

              <div className="flex gap-3 text-xs leading-normal">
                <Settings className="w-4.5 h-4.5 text-slate-400 shrink-0 mt-0.5" />
                <p className="text-slate-500">
                  <strong className="text-slate-700 block font-semibold mb-0.5">Environment Protection</strong>
                  Store secret variables exclusively inside Node environment configurations, never hardcoded in source.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
