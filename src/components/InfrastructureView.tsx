import React, { useState } from 'react';
import { 
  Server, 
  Cpu, 
  Layers, 
  HardDrive, 
  CheckCircle, 
  AlertTriangle, 
  RefreshCw, 
  Activity, 
  ArrowRight,
  Shield,
  Clock,
  Gauge
} from 'lucide-react';
import { MetricPoint } from '../types';

interface InfrastructureViewProps {
  currentMetrics: MetricPoint;
  simulateLoad: boolean;
  setSimulateLoad: (simulate: boolean) => void;
}

interface RegionNode {
  id: string;
  name: string;
  location: string;
  status: 'operational' | 'congested' | 'maintenance';
  podsCount: number;
  cpuLoad: number;
  memoryRatio: string;
  storageRatio: string;
}

export default function InfrastructureView({
  currentMetrics,
  simulateLoad,
  setSimulateLoad
}: InfrastructureViewProps) {
  const [regions, setRegions] = useState<RegionNode[]>([
    {
      id: "reg-1",
      name: "asia-east1",
      location: "Taiwan",
      status: "operational",
      podsCount: 8,
      cpuLoad: 32,
      memoryRatio: "14.2 GB / 32 GB",
      storageRatio: "340 GB / 2 TB"
    },
    {
      id: "reg-2",
      name: "us-central1",
      location: "Iowa, US",
      status: "operational",
      podsCount: 12,
      cpuLoad: 41,
      memoryRatio: "18.4 GB / 32 GB",
      storageRatio: "1.1 TB / 4 TB"
    },
    {
      id: "reg-3",
      name: "europe-west4",
      location: "Netherlands",
      status: "operational",
      podsCount: 6,
      cpuLoad: 18,
      memoryRatio: "8.1 GB / 24 GB",
      storageRatio: "140 GB / 1 TB"
    },
    {
      id: "reg-4",
      name: "australia-southeast1",
      location: "Sydney, AU",
      status: "maintenance",
      podsCount: 0,
      cpuLoad: 0,
      memoryRatio: "0 GB / 32 GB",
      storageRatio: "840 GB / 2 TB"
    }
  ]);

  const [activeRegionId, setActiveRegionId] = useState<string>("reg-1");
  const [isRestartingPods, setIsRestartingPods] = useState(false);
  const [testSuccess, setTestSuccess] = useState<boolean | null>(null);
  const [testingPing, setTestingPing] = useState(false);

  const selectedRegion = regions.find(r => r.id === activeRegionId) || regions[0];

  const handleRestartPods = () => {
    setIsRestartingPods(true);
    setTimeout(() => {
      setIsRestartingPods(false);
      // Randomize pod load slightly upon restart completion
      setRegions(prev => prev.map(r => r.id === activeRegionId ? {
        ...r,
        cpuLoad: 12,
        podsCount: r.podsCount + (r.id === 'reg-4' ? 4 : 0),
        status: r.id === 'reg-4' ? 'operational' : r.status
      } : r));
    }, 1500);
  };

  const handleRunPingTests = () => {
    setTestingPing(true);
    setTestSuccess(null);
    setTimeout(() => {
      setTestingPing(false);
      setTestSuccess(true);
    }, 1000);
  };

  const getRegionStatusBadge = (status: RegionNode['status']) => {
    switch (status) {
      case 'operational':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-700 border border-emerald-250">
            Operational
          </span>
        );
      case 'congested':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-100 text-amber-700 border border-amber-250 animate-pulse">
            Congested
          </span>
        );
      case 'maintenance':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-500 border border-slate-205">
            Maintenance
          </span>
        );
    }
  };

  // Adjust metrics dynamically for selected active region if simulation load is high
  const displayCpu = activeRegionId === 'reg-4' ? 0 : 
                     simulateLoad && activeRegionId === 'reg-1' ? Math.min(96, Math.round(currentMetrics.cpu + 15)) :
                     simulateLoad ? Math.min(88, Math.round(currentMetrics.cpu + 8)) :
                     Math.round(selectedRegion.cpuLoad);

  return (
    <div id="infrastructure-view" className="space-y-6">
      {/* Clusters list Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {regions.map((reg) => {
          const isSelected = reg.id === activeRegionId;
          const regCpu = reg.id === 'reg-4' ? 0 :
                        simulateLoad && reg.id === 'reg-1' ? 92 :
                        reg.cpuLoad;

          return (
            <div
              key={reg.id}
              onClick={() => setActiveRegionId(reg.id)}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                isSelected 
                  ? 'bg-white border-indigo-500 shadow-md shadow-indigo-600/5' 
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h4 className="text-xs font-mono font-bold text-slate-700">{reg.name}</h4>
                  <p className="text-xs text-slate-400 font-medium">{reg.location}</p>
                </div>
                {getRegionStatusBadge(reg.status)}
              </div>

              {reg.status !== 'maintenance' ? (
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Cluster CPU</span>
                    <span className="font-semibold font-mono">{regCpu}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-300 ${regCpu > 80 ? 'bg-rose-500' : regCpu > 60 ? 'bg-amber-500' : 'bg-indigo-500'}`} 
                      style={{ width: `${regCpu}%` }}
                    ></div>
                  </div>
                </div>
              ) : (
                <div className="mt-4 pt-1.5 text-[11px] text-slate-400 font-medium italic">
                  Node pools turned off for updates.
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Region details inspector card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Diagnostics & Specs (8 Cols) */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Node Cluster Diagnostics: <strong className="font-mono text-indigo-600 font-bold">{selectedRegion.name}</strong></h3>
              <p className="text-xs text-slate-400">Detailed container group configs and pipeline mapping</p>
            </div>
            {selectedRegion.status !== 'maintenance' && (
              <button
                id="btn-restart-pods"
                onClick={handleRestartPods}
                disabled={isRestartingPods}
                className="bg-slate-900 border border-slate-900 text-white disabled:bg-slate-100 disabled:text-slate-400 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-2 cursor-pointer transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRestartingPods ? 'animate-spin' : ''}`} />
                {isRestartingPods ? 'Restarting pods...' : 'Restart Pods'}
              </button>
            )}
          </div>

          {selectedRegion.status !== 'maintenance' ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Stat Indicator 1 */}
              <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-slate-500">
                  <Cpu className="w-4 h-4 text-indigo-500" />
                  <span className="text-xs font-semibold">Allocated Nodes</span>
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-800 tracking-tight">
                    {simulateLoad && selectedRegion.id === 'reg-1' ? selectedRegion.podsCount + 2 : selectedRegion.podsCount}
                  </div>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                    {simulateLoad && selectedRegion.id === 'reg-1' ? '+2 Autoscaled' : 'Constant count'}
                  </p>
                </div>
              </div>

              {/* Stat Indicator 2 */}
              <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-slate-500">
                  <HardDrive className="w-4 h-4 text-indigo-500" />
                  <span className="text-xs font-semibold">DRAM Allocated</span>
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-800 tracking-tight font-mono text-slate-700">
                    {selectedRegion.memoryRatio.split(' / ')[0]}
                  </div>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                    Limit: {selectedRegion.memoryRatio.split(' / ')[1]}
                  </p>
                </div>
              </div>

              {/* Stat Indicator 3 */}
              <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-slate-500">
                  <Gauge className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-semibold">Active CPU Load</span>
                </div>
                <div>
                  <div className={`text-2xl font-bold tracking-tight ${displayCpu > 80 ? 'text-rose-600' : 'text-slate-800'}`}>
                    {displayCpu}%
                  </div>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                    {displayCpu > 80 ? 'Heavy Load Threshold' : 'Nominal capacity'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center bg-slate-50 border border-slate-150 rounded-xl space-y-2 max-w-lg mx-auto">
              <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
              <p className="text-sm font-semibold text-slate-800">Cluster offline for routine maintenance</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                Nodes inside australia-southeast1 are currently undergoing infrastructure core-kernel updates. To restore pods to this region, click "Restart Pods" below to run the manual override initializer.
              </p>
              <div className="pt-2">
                <button
                  onClick={handleRestartPods}
                  disabled={isRestartingPods}
                  className="bg-indigo-600 hover:bg-indigo-700 border border-indigo-700 text-white font-semibold text-xs px-4 py-2 rounded-lg cursor-pointer transition-colors"
                >
                  Force Boot Nodes
                </button>
              </div>
            </div>
          )}

          {selectedRegion.status !== 'maintenance' && (
            <div className="space-y-4">
              <h4 className="text-xs uppercase font-bold text-slate-400 tracking-wider">Storage Node Capacity Map</h4>
              <div className="space-y-2 bg-slate-50 border border-slate-100 p-4 rounded-xl">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500 font-mono text-[11px]">{selectedRegion.storageRatio}</span>
                  <span className="font-semibold text-slate-700">Storage capacity safe</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-indigo-500 h-full w-[24%]"></div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Security & Ingress controls (4 Cols) */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Ingress Diagnostics</h3>
              <p className="text-xs text-slate-400">Validate network latency routes</p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs p-3 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-slate-500 font-medium">SSL / TSL Security</span>
                <span className="text-emerald-600 font-bold flex items-center gap-1.5 font-mono">
                  <Shield className="w-3.5 h-3.5 text-emerald-500" /> ACTIVE
                </span>
              </div>

              <div className="flex items-center justify-between text-xs p-3 bg-slate-50 rounded-lg border border-slate-105">
                <span className="text-slate-500 font-medium font-mono">Port Binding</span>
                <span className="text-indigo-600 font-mono font-semibold">3000 Ingress</span>
              </div>

              <div className="flex items-center justify-between text-xs p-3 bg-slate-50 rounded-lg border border-slate-105">
                <span className="text-slate-500 font-medium">SSL Certificate Expiry</span>
                <span className="text-slate-700 font-medium font-mono">In 84 days</span>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 mt-6 space-y-4">
            <button
              id="btn-run-latency-tests"
              onClick={handleRunPingTests}
              disabled={testingPing}
              className="w-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold py-2 rounded-md shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Activity className={`w-4 h-4 text-slate-400 ${testingPing ? 'animate-spin' : ''}`} />
              {testingPing ? 'Running ping assessment...' : 'Run Regional Ping Tests'}
            </button>

            {testSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-100 text-[11px] text-emerald-800 rounded-lg flex gap-2 items-center leading-normal">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="font-medium">All cloud connections validated. Average ingress latency: 42ms.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
