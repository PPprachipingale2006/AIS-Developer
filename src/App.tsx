import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Cpu, 
  Layers, 
  Key, 
  Terminal, 
  Sparkles, 
  Clock, 
  ChevronRight, 
  RefreshCw,
  Bell,
  Menu,
  X
} from 'lucide-react';

import { Deployment, MetricPoint } from './types';
import DashboardView from './components/DashboardView';
import DeploymentsView from './components/DeploymentsView';
import ModelRegistryView from './components/ModelRegistryView';
import InfrastructureView from './components/InfrastructureView';
import ApiKeysView from './components/ApiKeysView';

export default function App() {
  // Navigation active state
  type TabType = 'Dashboard' | 'Deployments' | 'Model Registry' | 'Infrastructure' | 'API Keys';
  const [activeTab, setActiveTab] = useState<TabType>('Dashboard');
  const [selectedEnv, setSelectedEnv] = useState<'Development' | 'Staging' | 'Production'>('Development');

  // Load Simulation state
  const [simulateLoad, setSimulateLoad] = useState<boolean>(false);

  // Time state for status bar
  const [localTime, setLocalTime] = useState<string>('');

  // Mobile sidebar state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Live simulation metrics state
  const [metrics, setMetrics] = useState<MetricPoint>({
    time: '',
    cpu: 42,
    memory: 18.4,
    requests: 120,
    latency: 42
  });

  // Master Deployments database state
  const [deployments, setDeployments] = useState<Deployment[]>([
    {
      id: "dep-1",
      version: "v2.4.1-rc3",
      status: "success",
      cluster: "asia-east1",
      timestamp: "4m ago",
      commitsAhead: 0,
      environment: "development",
      logs: [
        "[Ingress] Port binding completed successfully.",
        "[Proxy] Attached proxy socket handlers on port 8080",
        "[Runtime] Health checks reporting nominal logs."
      ]
    },
    {
      id: "dep-2",
      version: "v2.4.0-stable",
      status: "success",
      cluster: "asia-east1",
      timestamp: "2h ago",
      commitsAhead: 0,
      environment: "production",
      logs: [
        "[Core] Container initialization started.",
        "[Docker] Loaded layer cache 7a1f9e2b10",
        "[Runtime] Node production mode initialized.",
        "[Ingress] Port binding completed successfully."
      ]
    },
    {
      id: "dep-3",
      version: "v2.3.9-patch",
      status: "success",
      cluster: "asia-east1",
      timestamp: "1d ago",
      commitsAhead: 2,
      environment: "production",
      logs: [
        "[Runtime] Patch applied safely.",
        "[Ingress] Port binding completed successfully."
      ]
    },
    {
      id: "dep-4",
      version: "v2.3.8-stable",
      status: "rolled_back",
      cluster: "asia-east1",
      timestamp: "3d ago",
      commitsAhead: 0,
      environment: "production",
      logs: [
        "[Core] Deployment version reverted based on administrator command.",
        "[Rollback] Safe roll-away sequence triggered."
      ]
    }
  ]);

  // Update clocks every second
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setLocalTime(now.toLocaleTimeString());
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  // Fluctuating metric simulator
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => {
        let baseCpu = 24;
        let baseLatency = 38;
        let baseRequests = 105;
        let memoryGrowth = 0.02;

        if (simulateLoad) {
          // Increase bounds wildly for active stress testing simulation
          baseCpu = 78;
          baseLatency = 84;
          baseRequests = 420;
          memoryGrowth = 0.35;
        }

        const nextCpu = Math.min(100, Math.max(5, baseCpu + (Math.random() * 14 - 7)));
        const nextLatency = Math.max(10, baseLatency + (Math.random() * 12 - 6));
        const nextRequests = Math.max(20, baseRequests + (Math.random() * 30 - 15));
        const nextMemory = Math.min(31.8, Math.max(12.0, prev.memory + (Math.random() * memoryGrowth - memoryGrowth/2)));

        return {
          time: new Date().toLocaleTimeString(),
          cpu: nextCpu,
          memory: nextMemory,
          requests: nextRequests,
          latency: nextLatency
        };
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [simulateLoad]);

  // Command to initiate a mock deployment
  const handleTriggerDeploy = (version: string, env: 'development' | 'staging' | 'production', cluster: string) => {
    const newId = `dep-${Date.now()}`;
    const newDep: Deployment = {
      id: newId,
      version: version,
      status: 'building',
      cluster: cluster,
      timestamp: 'Just now',
      commitsAhead: 4,
      environment: env,
      logs: [
        "[Core] Initiating fresh bundle extraction script...",
        "[Docker] Creating container layers for runtime stack..."
      ]
    };

    setDeployments(prev => [newDep, ...prev]);
    setActiveTab('Deployments'); // Switch over to deployments view to look at logs

    // Transition state from building to success/fail in 3 seconds
    setTimeout(() => {
      setDeployments(prev => prev.map(dep => {
        if (dep.id === newId) {
          return {
            ...dep,
            status: 'success',
            logs: [
              ...dep.logs,
              "[Docker] Image built successfully - tags: node20-runtime-v1",
              "[Ingress] Provisioning external load balancer routes...",
              "[Ingress] Port 3000 verified. Serving live requests successfully.",
              "[Health] Deployment status resolved: GREEN"
            ]
          };
        }
        return dep;
      }));
    }, 3000);
  };

  // Rollback action handler
  const handleRollback = (id: string) => {
    setDeployments(prev => prev.map(dep => {
      if (dep.id === id) {
        return {
          ...dep,
          status: 'rolled_back',
          logs: [
            ...dep.logs,
            `[Rollback] Admin triggered dynamic rollback workflow on key: ${id}.`,
            "[Ingress] Routes detached cleanly from original ingress gates."
          ]
        };
      }
      return dep;
    }));
  };

  // Nav sidebars elements
  const sidebarNavItems = [
    { label: 'Dashboard', icon: Activity, tab: 'Dashboard' as TabType },
    { label: 'Deployments', icon: Terminal, tab: 'Deployments' as TabType },
    { label: 'Model Registry', icon: Sparkles, tab: 'Model Registry' as TabType },
    { label: 'Infrastructure', icon: Cpu, tab: 'Infrastructure' as TabType },
    { label: 'API Keys', icon: Key, tab: 'API Keys' as TabType },
  ];

  return (
    <div id="runtime-app-container" className="flex h-screen w-screen overflow-hidden font-sans bg-[#F8FAFC] text-slate-900">
      
      {/* SIDEBAR FOR DESKTOP */}
      <aside className="hidden lg:flex w-64 bg-[#0F172A] flex-col shrink-0">
        <div className="p-6 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-500 rounded flex items-center justify-center font-bold text-white shadow-md shadow-indigo-600/10">A</div>
            <div>
              <span className="text-white font-semibold tracking-tight block">AIS Developer</span>
              <span className="text-[10px] text-indigo-400 font-medium font-mono">WORKSPACE CORE</span>
            </div>
          </div>
        </div>
        
        {/* Nav list */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {sidebarNavItems.map((item) => {
            const isActive = activeTab === item.tab;
            return (
              <button
                key={item.tab}
                id={`sidebar-link-${item.label.toLowerCase().replace(' ', '-')}`}
                onClick={() => {
                  setActiveTab(item.tab);
                }}
                className={`w-full px-3 py-2.5 rounded-lg flex items-center gap-3 transition-colors cursor-pointer text-left ${
                  isActive 
                    ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/15' 
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border border-transparent'
                }`}
              >
                <item.icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                <span className="text-sm font-medium">{item.label}</span>
                {isActive && <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full ml-auto"></div>}
              </button>
            );
          })}
        </nav>

        {/* Info footer in drawer */}
        <div className="p-4 border-t border-slate-800/80 shrink-0">
          <div className="flex items-center gap-3 p-3 bg-slate-800/40 rounded-xl border border-slate-800/30">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></div>
            <div className="flex-1 overflow-hidden">
              <p className="text-xs text-zinc-100 font-semibold truncate">Dev Instance #475</p>
              <p className="text-[10px] text-emerald-400 font-medium font-mono mt-0.5">Running • v2.4.1</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MOBILE HEADER & DRAWER */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-40">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-indigo-500 rounded flex items-center justify-center font-bold text-white text-xs">A</div>
          <span className="text-slate-800 font-semibold tracking-tight text-sm">AIS Developer</span>
        </div>
        <button 
          id="btn-toggle-mobile-menu"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="text-slate-500 hover:text-slate-800 p-1.5 rounded-md hover:bg-slate-50 border border-slate-200 cursor-pointer"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* MOBILE NAV OVERLAY DRAWER */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-16 bg-slate-950/40 backdrop-blur-sm z-30 flex">
          <div className="w-64 bg-[#0F172A] p-4 flex flex-col space-y-2 border-r border-slate-800">
            {sidebarNavItems.map((item) => {
              const isActive = activeTab === item.tab;
              return (
                <button
                  key={item.tab}
                  onClick={() => {
                    setActiveTab(item.tab);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full px-3 py-2.5 rounded-lg flex items-center gap-3 transition-colors text-left cursor-pointer ${
                    isActive 
                      ? 'bg-indigo-600/10 text-indigo-400' 
                      : 'text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span className="text-sm font-medium">{item.label}</span>
                </button>
              );
            })}
            <div className="pt-6 border-t border-slate-800">
              <div className="p-3 bg-slate-800/40 rounded-lg">
                <p className="text-xs text-white font-medium">Dev Instance #475</p>
                <p className="text-[10px] text-emerald-400 mt-0.5">Running • v2.4.1</p>
              </div>
            </div>
          </div>
          <div className="flex-1" onClick={() => setIsMobileMenuOpen(false)}></div>
        </div>
      )}

      {/* MAIN VIEWPORT WRAPPER */}
      <div className="flex-1 flex flex-col h-full overflow-hidden pt-16 lg:pt-0">
        
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 md:px-8 shrink-0">
          <div className="flex items-center gap-2 text-xs md:text-sm overflow-hidden select-none">
            <span className="text-slate-400 shrink-0">Projects</span>
            <span className="text-slate-300 shrink-0">/</span>
            <span className="text-slate-500 font-semibold truncate">Core Runtime Dashboard</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            <span className="font-bold text-indigo-600 truncate">{activeTab}</span>
          </div>

          <div className="flex items-center gap-3 md:gap-4 shrink-0">
            {/* Environment select dropdown */}
            <select
              id="header-env-select"
              value={selectedEnv}
              onChange={(e) => {
                setSelectedEnv(e.target.value as any);
                // Also optionally trigger a small notice or trigger mock logs change
              }}
              className="text-xs bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-2.5 py-1.5 font-semibold outline-none cursor-pointer focus:ring-1 focus:ring-indigo-500 hover:bg-slate-100 transition-colors"
            >
              <option value="Development border-b">Development Environment</option>
              <option value="Staging">Staging Instance</option>
              <option value="Production">Production Cluster</option>
            </select>

            <button 
              id="btn-header-notifs"
              className="p-1.5 text-slate-400 hover:text-slate-600 cursor-pointer h-8 w-8 rounded-full hover:bg-slate-50 border border-slate-200 flex items-center justify-center relative md:inline-flex"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
            </button>
            <div className="w-8 h-8 rounded-full bg-slate-300 border border-slate-200 overflow-hidden flex items-center justify-center font-bold text-xs text-slate-600 select-none">P</div>
          </div>
        </header>

        {/* Dashboard Viewport with scroll padding */}
        <main id="main-tab-viewport" className="flex-1 p-6 md:p-8 overflow-y-auto">
          {activeTab === 'Dashboard' && (
            <DashboardView 
              currentMetrics={metrics} 
              deployments={deployments} 
              simulateLoad={simulateLoad}
              setSimulateLoad={setSimulateLoad}
              onNavigateToTab={(tabName) => setActiveTab(tabName as TabType)}
              onDeployNew={() => handleTriggerDeploy('v2.4.2-rc1', 'production', 'asia-east1')}
            />
          )}

          {activeTab === 'Deployments' && (
            <DeploymentsView 
              deployments={deployments}
              onTriggerDeploy={handleTriggerDeploy}
              onRollback={handleRollback}
            />
          )}

          {activeTab === 'Model Registry' && (
            <ModelRegistryView />
          )}

          {activeTab === 'Infrastructure' && (
            <InfrastructureView 
              currentMetrics={metrics}
              simulateLoad={simulateLoad}
              setSimulateLoad={setSimulateLoad}
            />
          )}

          {activeTab === 'API Keys' && (
            <ApiKeysView />
          )}
        </main>

        {/* Status Bar Footer */}
        <footer className="h-9 bg-slate-50 border-t border-slate-200 px-6 flex items-center justify-between text-[10px] text-zinc-500 font-semibold select-none shrink-0 overflow-hidden">
          <div className="flex gap-4 items-center overflow-hidden">
            <span className="flex items-center gap-1.5 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              System fully ready
            </span>
            <span className="hidden sm:inline text-slate-350">•</span>
            <span className="truncate">Connected API Node: <strong className="font-mono text-indigo-554 font-bold">dev-api-v2</strong></span>
          </div>

          <div className="flex gap-4 items-center shrink-0">
            <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-slate-400" /> Local Time: <strong className="font-mono font-bold">{localTime || '14:22:08'}</strong></span>
            <span className="hidden md:inline text-slate-350">•</span>
            <span className="hidden md:inline">Tag: <strong className="text-indigo-600 font-mono font-bold">Build: f78a2bc</strong></span>
          </div>
        </footer>
      </div>
    </div>
  );
}
