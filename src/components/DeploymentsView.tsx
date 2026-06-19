import React, { useState } from 'react';
import { 
  Terminal, 
  Layers, 
  GitBranch, 
  Cpu, 
  Search, 
  Plus, 
  RefreshCw, 
  X, 
  Server, 
  CornerDownRight,
  Info 
} from 'lucide-react';
import { Deployment } from '../types';

interface DeploymentsViewProps {
  deployments: Deployment[];
  onTriggerDeploy: (version: string, env: 'development' | 'staging' | 'production', cluster: string) => void;
  onRollback: (id: string) => void;
}

export default function DeploymentsView({
  deployments,
  onTriggerDeploy,
  onRollback
}: DeploymentsViewProps) {
  const [filterEnv, setFilterEnv] = useState<'all' | 'development' | 'staging' | 'production'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'success' | 'failed' | 'rolled_back' | 'building'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDeployModalOpen, setIsDeployModalOpen] = useState(false);
  
  // Custom Deploy Form State
  const [newVersion, setNewVersion] = useState('v2.4.2-rc1');
  const [newEnv, setNewEnv] = useState<'development' | 'staging' | 'production'>('production');
  const [newCluster, setNewCluster] = useState('asia-east1');

  // Logs Terminal State
  const [selectedDeployment, setSelectedDeployment] = useState<Deployment | null>(deployments[0] || null);

  // Filter deployments
  const filteredDeps = deployments.filter(dep => {
    const matchEnv = filterEnv === 'all' || dep.environment === filterEnv;
    const matchStatus = filterStatus === 'all' || dep.status === filterStatus;
    const matchSearch = dep.version.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        dep.cluster.toLowerCase().includes(searchQuery.toLowerCase());
    return matchEnv && matchStatus && matchSearch;
  });

  const getStatusBadgeColor = (status: Deployment['status']) => {
    switch (status) {
      case 'success':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'failed':
        return 'bg-rose-100 text-rose-700 border-rose-200';
      case 'rolled_back':
        return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'building':
        return 'bg-indigo-100/50 text-indigo-700 border-indigo-200 animate-pulse';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const handleCreateDeployment = (e: React.FormEvent) => {
    e.preventDefault();
    onTriggerDeploy(newVersion, newEnv, newCluster);
    setIsDeployModalOpen(false);
    // Open logs for the building deployment
    setTimeout(() => {
      // Find the newly triggered deploy item (first index)
    }, 100);
  };

  return (
    <div id="deployments-view" className="space-y-6">
      {/* Top Controls Grid */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* SEARCH */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="search-deployments"
              type="text"
              placeholder="Search deployments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-lg pl-9 pr-4 py-2 outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* ENV FILTER */}
          <select
            id="filter-env"
            value={filterEnv}
            onChange={(e) => setFilterEnv(e.target.value as any)}
            className="bg-white border border-slate-200 text-slate-700 text-xs rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-indigo-500 transition-colors cursor-pointer"
          >
            <option value="all">All Environments</option>
            <option value="development">Development</option>
            <option value="staging">Staging</option>
            <option value="production">Production</option>
          </select>

          {/* STATUS FILTER */}
          <select
            id="filter-status"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="bg-white border border-slate-200 text-slate-700 text-xs rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-indigo-500 transition-colors cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="success font-bold text-emerald-600">Success</option>
            <option value="building">Building</option>
            <option value="rolled_back">Rolled Back</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        <button
          id="btn-open-deploy-modal"
          onClick={() => {
            // Suggest Next reasonable version based on existing building or stable ones
            const count = deployments.length + 1;
            setNewVersion(`v2.4.${count}-rc${Math.floor(Math.random() * 3) + 1}`);
            setIsDeployModalOpen(true);
          }}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-lg border border-indigo-700 shadow-sm flex items-center gap-2 cursor-pointer transition-colors w-full md:w-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          Trigger New Deployment
        </button>
      </div>

      {/* Main Grid: Left List, Right Inspector Terminal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[550px]">
        {/* LEFT COLUMN: Table/List of deployments */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
          <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center shrink-0">
            <span className="text-sm font-semibold text-slate-800">Deployment History</span>
            <span className="text-xs text-slate-400 font-mono font-medium">{filteredDeps.length} match(es)</span>
          </div>

          <div className="flex-1 overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#FAFBFD] sticky top-0 border-b border-slate-100 z-10 shadow-sm">
                <tr>
                  <th className="px-6 py-3 text-[10px] uppercase font-bold text-slate-400">Target</th>
                  <th className="px-6 py-3 text-[10px] uppercase font-bold text-slate-400 font-mono">Region</th>
                  <th className="px-6 py-3 text-[10px] uppercase font-bold text-slate-400">Environment</th>
                  <th className="px-6 py-3 text-[10px] uppercase font-bold text-slate-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDeps.map((dep) => (
                  <tr 
                    key={dep.id} 
                    onClick={() => setSelectedDeployment(dep)}
                    className={`hover:bg-indigo-50/20 cursor-pointer transition-colors ${
                      selectedDeployment?.id === dep.id ? 'bg-indigo-50/50' : ''
                    }`}
                  >
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-slate-700 font-mono">{dep.version}</span>
                        <div className="flex gap-2 items-center mt-1">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold border ${getStatusBadgeColor(dep.status)}`}>
                            {dep.status}
                          </span>
                          {dep.commitsAhead > 0 && (
                            <span className="text-[10px] text-slate-400 font-mono">
                              +{dep.commitsAhead} commit(s)
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-mono text-slate-600">{dep.cluster}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${
                        dep.environment === 'production' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
                        dep.environment === 'staging' ? 'bg-slate-100 text-slate-600' : 'bg-slate-50 text-slate-500'
                      }`}>
                        {dep.environment}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                      {dep.status === 'success' ? (
                        <button
                          id={`btn-rollback-${dep.id}`}
                          onClick={() => onRollback(dep.id)}
                          className="bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-[11px] font-bold px-2 py-1 rounded transition-colors cursor-pointer"
                        >
                          Rollback
                        </button>
                      ) : (
                        <span className="text-xs text-slate-300 font-mono font-medium">—</span>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredDeps.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center">
                      <p className="text-sm text-slate-500">No deployments match your search filters.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* RIGHT COLUMN: Terminal Logs Drawer wrapper */}
        <div id="logs-inspector-panel" className="lg:col-span-5 bg-[#0F172A] rounded-xl border border-slate-800 shadow-xl overflow-hidden flex flex-col h-full text-slate-100">
          {/* Header */}
          <div className="px-5 py-4 border-b border-slate-800 bg-slate-900/60 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-semibold tracking-wide text-zinc-100">Live Console Stream</span>
            </div>
            {selectedDeployment && (
              <span className="text-[10px] font-mono font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                Target: {selectedDeployment.version}
              </span>
            )}
          </div>

          {/* Terminal Console */}
          <div className="flex-1 p-5 overflow-y-auto font-mono text-xs select-all leading-relaxed space-y-2 select-text selection:bg-indigo-500 selection:text-white">
            {selectedDeployment ? (
              <div className="space-y-1 text-[#E2E8F0]">
                <div className="text-slate-500 mb-2">/* Deployment logs session started */</div>
                <div className="text-indigo-400 font-semibold">[INFO] Triggering container pool provisioning...</div>
                <div className="text-slate-400">[CORE] Instance target environment: {selectedDeployment.environment.toUpperCase()}</div>
                <div className="text-slate-400">[CORE] Region binding: {selectedDeployment.cluster}</div>
                <div className="text-slate-400">[GIT] Fetching commits... Repository up to date.</div>
                
                <div className="pt-2 text-indigo-300 font-semibold">[BUILD] Executing: npm run build</div>
                <div className="text-slate-400 pl-4">&gt; @google/genai@2.4.0 compile_applet</div>
                <div className="text-slate-400 pl-4">&gt; vite build --mode production</div>
                <div className="text-emerald-400 pl-4 font-semibold">✓ vite build successfully completed in 2410ms</div>
                <div className="text-slate-400 pl-4">dist/index.html                     0.45 KiB</div>
                <div className="text-slate-400 pl-4">dist/assets/index-D8g9F1aZ.js      121.04 KiB</div>
                <div className="text-slate-400 pl-4">dist/assets/index-G6mN2a9s.css     42.10 KiB</div>

                <div className="pt-2 text-[#F1F5F9] font-semibold">[HEALTH] Launching instances...</div>
                {selectedDeployment.logs.map((logLine, index) => (
                  <div key={index} className="flex gap-2 items-start text-xs">
                    <span className="text-indigo-500 font-semibold shrink-0">❖</span>
                    <span className={
                      logLine.includes('Error') || logLine.includes('FAIL') ? 'text-rose-400' :
                      logLine.includes('Success') || logLine.includes('ready') ? 'text-emerald-400' : 'text-slate-300'
                    }>
                      {logLine}
                    </span>
                  </div>
                ))}

                {selectedDeployment.status === 'success' && (
                  <div className="text-emerald-400 font-bold mt-4 pt-1 border-t border-slate-800">
                    ✚ SUCCESS: Pipeline run completed. Container port ingress active on port 3000.
                  </div>
                )}
                {selectedDeployment.status === 'rolled_back' && (
                  <div className="text-amber-400 font-semibold mt-4 pt-1 border-t border-slate-800">
                    ⚠ NOTICE: Version gracefully rolled back. Serves as reference deployment.
                  </div>
                )}
                {selectedDeployment.status === 'failed' && (
                  <div className="text-rose-400 font-bold mt-4 pt-1 border-t border-slate-800">
                    ✖ CRITICAL: Build pipeline failed in deployment runtime validation step.
                  </div>
                )}
                {selectedDeployment.status === 'building' && (
                  <div className="text-indigo-400 font-bold mt-4 pt-1 border-t border-slate-800 animate-pulse flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    [BUILDING] Deploying live to clusters... Inspecting ingress gates...
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-2">
                <Info className="w-8 h-8 text-slate-700" />
                <p className="text-slate-400 font-semibold text-xs">No Deployment Selected</p>
                <p className="text-[10px] text-slate-500">Pick a pipeline sequence from the history list, to inspect telemetry logs</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* TRIGGER DEPLOY MODAL (DIRECTIONS / DIALOG-STYLED ELEMENT) */}
      {isDeployModalOpen && (
        <div id="deploy-dialog-overlay" className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div id="deploy-dialog" className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <span className="text-sm font-semibold">New Runtime Deploy Run</span>
              <button 
                id="btn-close-deploy-dialog"
                onClick={() => setIsDeployModalOpen(false)} 
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreateDeployment} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">Deployment Target Version</label>
                <input
                  id="dialog-input-version"
                  type="text"
                  required
                  value={newVersion}
                  onChange={(e) => setNewVersion(e.target.value)}
                  placeholder="e.g. v2.4.2"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div id="dialog-select-env-container" className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">Environment Environment</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['development', 'staging', 'production'] as const).map((envOpt) => (
                    <button
                      key={envOpt}
                      type="button"
                      onClick={() => setNewEnv(envOpt)}
                      className={`text-xs font-semibold py-2 rounded-md capitalize cursor-pointer border ${
                        newEnv === envOpt 
                          ? 'bg-indigo-50 border-indigo-500 text-indigo-700' 
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {envOpt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">Cluster Cloud Region</label>
                <select
                  id="dialog-select-cluster"
                  value={newCluster}
                  onChange={(e) => setNewCluster(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                >
                  <option value="asia-east1">asia-east1 (Taiwan)</option>
                  <option value="us-central1">us-central1 (Iowa)</option>
                  <option value="europe-west4">europe-west4 (Netherlands)</option>
                  <option value="australia-southeast1">australia-southeast1 (Sydney)</option>
                </select>
              </div>

              <div className="bg-slate-50 border border-slate-100 p-3 rounded-lg text-[11px] text-slate-500 flex gap-2 items-start mt-2">
                <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <p>This triggers a clean Docker build task that triggers pipeline checks and provisions clean, self-isolated containers.</p>
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-slate-100 mt-6 bg-slate-50 -mx-6 -mb-6 p-4">
                <button
                  type="button"
                  id="btn-cancel-deploy"
                  onClick={() => setIsDeployModalOpen(false)}
                  className="text-xs text-slate-600 hover:text-slate-800 bg-white border border-slate-200 cursor-pointer px-4 py-2 rounded-lg font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="btn-confirm-deploy"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer text-xs font-semibold px-4 py-2 rounded-lg border border-indigo-700 transition-colors shadow-sm"
                >
                  Build & Ingest
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
