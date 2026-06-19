import React, { useState } from 'react';
import { 
  Cpu, 
  Layers, 
  Send, 
  Terminal, 
  Sparkles, 
  Activity, 
  CheckCircle, 
  AlertTriangle,
  Info
} from 'lucide-react';
import { Model } from '../types';

export default function ModelRegistryView() {
  const [models, setModels] = useState<Model[]>([
    {
      id: "m-1",
      name: "gemini-3.5-flash",
      parameters: "Multimodal",
      latency: "12ms",
      errorRate: "0.01%",
      status: "active",
      description: "Our fastest multimodal model with highly optimized token processing speeds and excellent context parsing."
    },
    {
      id: "m-2",
      name: "gemini-2.5-pro",
      parameters: "Ultra-high reasoning",
      latency: "45ms",
      errorRate: "0.03%",
      status: "active",
      description: "Optimized for complex reasoning tasks, deep-dive programming assistance, logic validation, and mathematical modeling."
    },
    {
      id: "m-3",
      name: "gemini-1.5-flash",
      parameters: "1M context window",
      latency: "18ms",
      errorRate: "0.06%",
      status: "active",
      description: "Efficient model for light contextual prompts, perfect for high-speed indexing and general task pipelines."
    },
    {
      id: "m-4",
      name: "custom-code-llama",
      parameters: "70B parameters",
      latency: "—",
      errorRate: "—",
      status: "offline",
      description: "Self-managed fine-tuned syntax assistant, currently paused to conserve secondary infrastructure nodes."
    }
  ]);

  const [selectedModel, setSelectedModel] = useState<Model>(models[0]);
  const [prompt, setPrompt] = useState("");
  const [playgroundLogs, setPlaygroundLogs] = useState<{ id: string; role: 'user' | 'assistant'; text: string; mToken: number; genTime: string }[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleTestModel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isGenerating) return;

    const userPrompt = prompt.trim();
    setPrompt("");
    setPlaygroundLogs(prev => [...prev, {
      id: Date.now().toString() + '-user',
      role: 'user',
      text: userPrompt,
      mToken: 0,
      genTime: '0ms'
    }]);

    setIsGenerating(true);

    // Simulate token streaming/generation latency
    setTimeout(() => {
      let mockReply = "";
      let elapsedStr = "";
      let tokenCount = 0;

      if (selectedModel.name.includes("gemini-3.5")) {
        mockReply = `Successfully processed prompt matching "${userPrompt}"\n\nResult output format: OK\nContainer ingress check: Active\nPort configuration verified on 3000\nDeployment health matches 100% standard rules. No critical alarms detected in secondary zones.`;
        elapsedStr = "124ms";
        tokenCount = 76;
      } else if (selectedModel.name.includes("gemini-2.5")) {
        mockReply = `Deep Reasoning Core validation for "${userPrompt}":\n- Evaluated 4 separate worker container logs.\n- Status: OK\n- Verified cluster latency average is stable at 42ms.\n- Action item: Ingress traffic routes normally. Maintain standard deployment bounds.`;
        elapsedStr = "284ms";
        tokenCount = 112;
      } else {
        mockReply = `Response for prompt: "${userPrompt}"\nAll clusters are operating at nominal levels with active load monitoring. Ready to accept API requests.`;
        elapsedStr = "196ms";
        tokenCount = 42;
      }

      setPlaygroundLogs(prev => [...prev, {
        id: Date.now().toString() + '-assistant',
        role: 'assistant',
        text: mockReply,
        mToken: tokenCount,
        genTime: elapsedStr
      }]);
      setIsGenerating(false);
    }, 800);
  };

  const getModelStatusLabel = (status: Model['status']) => {
    switch (status) {
      case 'active':
        return (
          <span className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold bg-emerald-100/50 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Active
          </span>
        );
      case 'deploying':
        return (
          <span className="flex items-center gap-1.5 text-xs text-indigo-600 font-semibold bg-indigo-100/50 border border-indigo-200 px-2 py-0.5 rounded-full shrink-0 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span> Installing
          </span>
        );
      case 'offline':
        return (
          <span className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold bg-slate-100/50 border border-slate-200 px-2 py-0.5 rounded-full shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span> Paused
          </span>
        );
    }
  };

  return (
    <div id="model-registry-view" className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: Model Registry list */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Model Registry Library</h3>
              <p className="text-xs text-slate-400">Available AI model configurations on this node cluster</p>
            </div>

            <div className="space-y-3">
              {models.map((model) => (
                <div
                  key={model.id}
                  onClick={() => model.status !== 'offline' && setSelectedModel(model)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    model.status === 'offline' 
                      ? 'bg-slate-50/50 border-slate-100 cursor-not-allowed opacity-60' 
                      : selectedModel.id === model.id
                        ? 'bg-indigo-50/20 border-indigo-500 shadow-sm shadow-indigo-600/5'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 font-mono tracking-tight">{model.name}</h4>
                      <p className="text-xs text-slate-400 mt-0.5 font-medium">{model.parameters}</p>
                    </div>
                    {getModelStatusLabel(model.status)}
                  </div>
                  <p className="text-xs text-slate-500 mt-2.5 line-clamp-2 leading-relaxed">{model.description}</p>
                  
                  {model.status !== 'offline' && (
                    <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex gap-4 text-[10px] font-mono text-slate-500 uppercase tracking-wider font-semibold">
                      <span>Avg Latency: <strong className="text-slate-700">{model.latency}</strong></span>
                      <span>Err rate: <strong className="text-slate-700">{model.errorRate}</strong></span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Interactive test sandbox */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[580px]">
          {/* Header */}
          <div className="px-5 py-4 border-b border-slate-100 bg-[#FAFBFD] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              <span className="text-sm font-semibold text-slate-800">Playground: <strong className="font-mono text-indigo-600 font-bold">{selectedModel.name}</strong></span>
            </div>
            <div className="text-[10px] bg-slate-100 border border-slate-200 px-2 py-0.5 rounded font-mono text-slate-500">
              Interactive Mode
            </div>
          </div>

          {/* Prompt Logs stream */}
          <div className="flex-1 p-5 overflow-y-auto bg-slate-50 border-b border-slate-100 space-y-4">
            {playgroundLogs.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                <div className="p-3 bg-white rounded-full border border-slate-150 shadow-sm text-indigo-500">
                  <Terminal className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-700">Model Deployment Sandbox ready</p>
                  <p className="text-[10px] text-slate-400 max-w-sm mt-1 leading-relaxed">
                    Submit test inputs to check the active model's JSON bindings, system triggers, response speeds, or custom integration layouts.
                  </p>
                </div>
                <div className="pt-2 w-full max-w-xs flex flex-wrap gap-1.5 justify-center">
                  <button 
                    onClick={() => setPrompt("Check database connectivity")}
                    className="text-[10px] bg-white border border-slate-200 hover:border-slate-350 px-2.5 py-1 text-slate-600 rounded-md cursor-pointer transition-colors"
                  >
                    "Check database connectivity"
                  </button>
                  <button 
                    onClick={() => setPrompt("Status assessment for asia-east1")}
                    className="text-[10px] bg-white border border-slate-200 hover:border-slate-350 px-2.5 py-1 text-slate-600 rounded-md cursor-pointer transition-colors"
                  >
                    "Status assessment for asia-east1"
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {playgroundLogs.map((log) => (
                  <div 
                    key={log.id} 
                    className={`flex flex-col max-w-[85%] rounded-xl p-3.5 border ${
                      log.role === 'user' 
                        ? 'bg-white border-slate-200 self-end ml-auto' 
                        : 'bg-indigo-950 border-indigo-900 text-indigo-100 self-start mr-auto'
                    }`}
                  >
                    <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 mb-1.5 pb-1 border-b border-dashed border-slate-150">
                      <span>{log.role === 'user' ? 'USER REQUEST' : 'ROUTING METRIC'}</span>
                      {log.role === 'assistant' && (
                        <span className="text-indigo-400">T: {log.mToken} • L: {log.genTime}</span>
                      )}
                    </div>
                    <p className={`text-xs leading-relaxed whitespace-pre-wrap font-mono ${log.role === 'user' ? 'text-slate-850' : 'text-slate-200'}`}>
                      {log.text}
                    </p>
                  </div>
                ))}
                {isGenerating && (
                  <div className="bg-indigo-950 border border-indigo-900 text-indigo-100 rounded-xl p-3.5 max-w-[85%] self-start mr-auto animate-pulse flex items-center gap-2">
                    <Activity className="w-3.5 h-3.5 text-indigo-400 animate-spin" />
                    <span className="text-xs font-mono">Stream response processing...</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Form input */}
          <form onSubmit={handleTestModel} className="p-4 bg-white flex gap-3 shrink-0">
            <input
              id="model-playground-input"
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={`Submit prompt directly to ${selectedModel.name}...`}
              className="flex-1 bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg px-3.5 py-2.5 outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            />
            <button
              id="btn-submit-test-prompt"
              type="submit"
              disabled={!prompt.trim() || isGenerating}
              className="bg-indigo-600 hover:bg-indigo-700 text-white disabled:bg-slate-100 disabled:text-slate-455 disabled:opacity-45 text-xs font-semibold px-4 rounded-lg flex items-center justify-center shrink-0 cursor-pointer transition-colors shadow-sm"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
