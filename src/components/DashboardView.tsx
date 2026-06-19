import React from 'react';
import { 
  Activity, 
  Cpu, 
  TrendingUp, 
  Database, 
  Play, 
  Terminal, 
  CheckCircle, 
  XCircle, 
  RefreshCw, 
  AlertCircle,
  HardDrive
} from 'lucide-react';
import { Deployment, MetricPoint } from '../types';

interface DashboardViewProps {
  currentMetrics: MetricPoint;
  deployments: Deployment[];
  simulateLoad: boolean;
  setSimulateLoad: (simulate: boolean) => void;
  onNavigateToTab: (tab: string) => void;
  onDeployNew: () => void;
}

export default function DashboardView({
  currentMetrics,
  deployments,
  simulateLoad,
  setSimulateLoad,
  onNavigateToTab,
  onDeployNew
}: DashboardViewProps) {
  // Get latest 4 deployments for dashboard row
  const recentDeps = deployments.slice(0, 4);

  // Status mapping
  const getStatusBadge = (status: Deployment['status']) => {
    switch (status) {
      case 'success':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-700 border border-emerald-200">
            Success
          </span>
        );
      case 'building':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-indigo-100/50 text-indigo-700 border border-indigo-200 animate-pulse">
            Building
          </span>
        );
      case 'rolled_back':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-100 text-amber-700 border border-amber-200">
            Rolled Back
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-100 text-rose-700 border border-rose-200">
            Failed
          </span>
        );
      default:
        return null;
    }
  };

  const roundedAvgLatency = Math.round(currentMetrics.latency);
  const roundedCpu = Math.round(currentMetrics.cpu);
  const roundedMemory = Math.round(currentMetrics.memory * 10) / 10;
  const memoryPct = (currentMetrics.memory / 32) * 100;
  
  // Calculate dynamic volume based on current metrics
  const requestVolStr = (currentMetrics.requests * 3600 * 24 / 1000).toFixed(1) + "K";
  const errorRateStr = (currentMetrics.requests > 120 && simulateLoad ? "0.12%" : "0.04%");

  return (
    <div id="dashboard-view" className="space-y-6">
      {/* Simulation Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-4 rounded-xl border border-slate-800 shadow-lg text-white flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex gap-4 items-center">
          <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/20">
            <Activity className={`w-5 h-5 ${simulateLoad ? 'animate-pulse text-indigo-400' : ''}`} />
          </div>
          <div>
            <h4 className="text-sm font-semibold tracking-tight text-white mb-0.5">Runtime Stress Testing Sandbox</h4>
            <p className="text-xs text-slate-400">Simulate background API traffic loads to inspect CPU spikes, latency fluctuations, and deployment logs.</p>
          </div>
        </div>
        <button
          id="btn-toggle-load-simulation"
          onClick={() => setSimulateLoad(!simulateLoad)}
          className={`px-4 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center gap-2 cursor-pointer ${
            simulateLoad 
              ? 'bg-amber-600 text-white shadow-amber-900/20 border border-amber-500 hover:bg-amber-500' 
              : 'bg-indigo-600 text-white shadow-slate-950/20 hover:bg-indigo-500 border border-indigo-500'
          }`}
        >
          {simulateLoad ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              Stop Traffic Simulation
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5" />
              Simulate Active Load
            </>
          )}
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div id="stat-card-availability" className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-2">API Availability</p>
          <div className="flex items-end justify-between">
            <div className="flex items-end gap-2">
              <span className="text-2xl font-bold text-slate-800 tracking-tight">99.98%</span>
              <span className="text-xs text-emerald-600 font-semibold mb-1 flex items-center gap-0.5">
                <TrendingUp className="w-3 h-3" /> +0.02%
              </span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-500 border border-emerald-100">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
        </div>

        <div id="stat-card-latency" className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-2">Avg. Latency</p>
          <div className="flex items-end justify-between">
            <div className="flex items-end gap-2">
              <span className="text-2xl font-bold text-slate-800 tracking-tight">{roundedAvgLatency}ms</span>
              <span className={`text-xs font-semibold mb-1 ${simulateLoad ? 'text-indigo-600' : 'text-emerald-600'}`}>
                {simulateLoad ? '+12ms' : '-3ms'}
              </span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-500 border border-indigo-100">
              <Cpu className="w-4 h-4" />
            </div>
          </div>
        </div>

        <div id="stat-card-volume" className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-2">Request Volume</p>
          <div className="flex items-end justify-between">
            <div className="flex items-end gap-2">
              <span className="text-2xl font-bold text-slate-800 tracking-tight">{requestVolStr}</span>
              <span className="text-xs text-slate-400 font-medium mb-1">
                {simulateLoad ? 'Load: Active' : 'Last 24h'}
              </span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-500 border border-slate-100">
              <Database className="w-4 h-4" />
            </div>
          </div>
        </div>

        <div id="stat-card-errors" className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-2">Error Rate</p>
          <div className="flex items-end justify-between">
            <div className="flex items-end gap-2">
              <span className="text-2xl font-bold text-slate-800 tracking-tight">{errorRateStr}</span>
              <span className={`text-xs font-semibold mb-1 ${simulateLoad ? 'text-amber-500' : 'text-slate-400'}`}>
                {simulateLoad ? 'Slight Spikes' : 'Stable'}
              </span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center text-rose-500 border border-rose-100">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Left (Recent Deployments), Right (Health Trackers) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel: Recent Deployments */}
        <div id="recent-deployments-panel" className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Recent Deployments</h3>
              <p className="text-xs text-slate-400">Track and manage microservices environments</p>
            </div>
            <div className="flex gap-2">
              <button 
                id="btn-trigger-new-deploy-dash" 
                onClick={onDeployNew}
                className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded font-medium border border-indigo-700 cursor-pointer transition-colors"
              >
                Trigger Deploy
              </button>
              <button 
                id="btn-goto-deployments"
                onClick={() => onNavigateToTab('Deployments')} 
                className="text-xs text-indigo-600 font-medium px-2 py-1.5 hover:bg-indigo-50 rounded transition-colors cursor-pointer"
              >
                View all
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-3.5 text-[10px] uppercase tracking-wider font-bold text-slate-400">Version</th>
                  <th className="px-6 py-3.5 text-[10px] uppercase tracking-wider font-bold text-slate-400">Status</th>
                  <th className="px-6 py-3.5 text-[10px] uppercase tracking-wider font-bold text-slate-400">Cluster</th>
                  <th className="px-6 py-3.5 text-[10px] uppercase tracking-wider font-bold text-slate-400">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentDeps.map((dep) => (
                  <tr key={dep.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 text-sm font-mono text-slate-700 font-medium">{dep.version}</td>
                    <td className="px-6 py-4">{getStatusBadge(dep.status)}</td>
                    <td className="px-6 py-4 text-sm text-slate-600 font-mono">{dep.cluster}</td>
                    <td className="px-6 py-4 text-sm text-slate-500">{dep.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Panel: Infrastructure Health */}
        <div id="infrastructure-health-panel" className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-sm font-semibold text-slate-800">Infrastructure Health</h3>
              <button 
                id="btn-goto-infra"
                onClick={() => onNavigateToTab('Infrastructure')} 
                className="text-xs text-indigo-600 hover:underline cursor-pointer"
              >
                Diagnostics
              </button>
            </div>
            
            <div className="space-y-6">
              {/* CPU Usage */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500 flex items-center gap-1"><Cpu className="w-3.5 h-3.5" /> CPU Usage</span>
                  <span className={`font-mono font-semibold ${roundedCpu > 80 ? 'text-rose-600' : 'text-slate-700'}`}>{roundedCpu}%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 ${roundedCpu > 80 ? 'bg-rose-500' : roundedCpu > 60 ? 'bg-amber-500' : 'bg-indigo-500'}`} 
                    style={{ width: `${roundedCpu}%` }}
                  ></div>
                </div>
              </div>

              {/* Memory Allocation */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500 flex items-center gap-1"><HardDrive className="w-3.5 h-3.5" /> Memory Allocation</span>
                  <span className="font-mono text-slate-700 font-semibold">{roundedMemory} GB / 32 GB</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-indigo-50 h-full w-full relative"
                  >
                    <div 
                      className="bg-indigo-500 h-full absolute top-0 left-0 transition-all duration-300"
                      style={{ width: `${memoryPct}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Network Throughput */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500 flex items-center gap-1"><TrendingUp className="w-3.5 h-3.5" /> Disk Throughput</span>
                  <span className="font-mono text-slate-700 font-semibold">{simulateLoad ? "385 MB/s" : "145 MB/s"}</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full transition-all duration-300"
                    style={{ width: simulateLoad ? '65%' : '24%' }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <div id="cluster-region-status-callout" className="mt-6 p-4 bg-slate-50 rounded-lg border border-slate-100">
            <div className="flex items-start gap-3">
              <div className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${simulateLoad ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></div>
              <div>
                <p className="text-xs font-semibold text-slate-700">Cluster Status: {simulateLoad ? 'High Traffic Flow' : 'Nominal'}</p>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                  {simulateLoad 
                    ? 'Autoscaling active in asia-east1. Added +2 auxiliary worker pods to balance high load requests.' 
                    : 'All regions fully operational. Minimum worker pod counts active. Next maintenance in 4 days.'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
