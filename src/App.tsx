import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  ShieldCheck, 
  ShieldAlert, 
  Activity, 
  Search, 
  FileCode, 
  Globe, 
  History, 
  Settings, 
  ChevronRight, 
  Clock, 
  BarChart3,
  AlertTriangle,
  Zap,
  Lock,
  Menu,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { ThreatLevel, ScanResult, ActivityLog } from './types';
import { scanContent } from './services/geminiScanner';
import Markdown from 'react-markdown';

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active?: boolean, onClick?: () => void }) => (
  <button
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group text-sm font-medium",
      active 
        ? "bg-accent/10 text-accent border border-accent/20" 
        : "text-gray-400 hover:text-white hover:bg-white/5"
    )}
  >
    <Icon className={cn("w-4 h-4", active ? "text-accent" : "group-hover:text-white")} />
    {label}
  </button>
);

const ThreatBadge = ({ level }: { level: ThreatLevel }) => {
  const styles = {
    [ThreatLevel.CLEAN]: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    [ThreatLevel.LOW]: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    [ThreatLevel.MEDIUM]: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    [ThreatLevel.HIGH]: "bg-orange-500/10 text-orange-400 border-orange-500/20",
    [ThreatLevel.CRITICAL]: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  };
  return (
    <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border", styles[level])}>
      {level}
    </span>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'scanner' | 'activity'>('dashboard');
  const [scans, setScans] = useState<ScanResult[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Simulated browser activity feed
  useEffect(() => {
    const mockActivities: ActivityLog[] = [
      { id: '1', timestamp: new Date().toISOString(), action: 'GET /api/v1/auth', status: 'allowed', origin: 'google.com' },
      { id: '2', timestamp: new Date().toISOString(), action: 'POST /upload', status: 'flagged', origin: 'unknown-host.ru' },
      { id: '3', timestamp: new Date().toISOString(), action: 'TCP Connect :443', status: 'allowed', origin: 'github.com' },
      { id: '4', timestamp: new Date().toISOString(), action: 'Execute bin/sh', status: 'blocked', origin: 'localhost' },
    ];
    setActivities(mockActivities);
  }, []);

  const handleScan = async (content: string, type: 'file' | 'url') => {
    if (!content.trim()) return;
    
    setIsScanning(true);
    setScanProgress(0);
    
    const interval = setInterval(() => {
      setScanProgress(p => (p >= 90 ? 90 : p + 10));
    }, 200);

    try {
      const result = await scanContent(content, type);
      setScans(prev => [result, ...prev]);
      setScanProgress(100);
      
      // Update activity feed with the scan event
      const newActivity: ActivityLog = {
        id: Math.random().toString(),
        timestamp: new Date().toISOString(),
        action: `Security Scan: ${type.toUpperCase()}`,
        status: result.threatLevel === ThreatLevel.CLEAN ? 'allowed' : 'flagged',
        origin: 'Titan Guard Internal'
      };
      setActivities(prev => [newActivity, ...prev]);

    } catch (error) {
      console.error(error);
    } finally {
      clearInterval(interval);
      setTimeout(() => {
        setIsScanning(false);
        setScanProgress(0);
      }, 500);
    }
  };

  return (
    <div className="flex h-screen bg-[#0A0A0B] overflow-hidden text-gray-100 italic-serif-headers">
      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            className="w-64 border-r border-white/5 bg-[#0D0D0F] p-4 flex flex-col gap-8 z-30 relative"
          >
            <div className="flex items-center gap-3 px-2 py-4">
              <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.3)]">
                <Shield className="text-white w-6 h-6" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-white leading-none">TITAN GUARD</h1>
                <span className="text-[10px] text-accent font-mono uppercase tracking-[0.2em]">Malware Blocker</span>
              </div>
            </div>

            <nav className="flex-1 space-y-1">
              <SidebarItem 
                icon={BarChart3} 
                label="Dashboard" 
                active={activeTab === 'dashboard'} 
                onClick={() => setActiveTab('dashboard')} 
              />
              <SidebarItem 
                icon={Search} 
                label="Advanced Scanner" 
                active={activeTab === 'scanner'} 
                onClick={() => setActiveTab('scanner')} 
              />
              <SidebarItem 
                icon={Activity} 
                label="Live Activity" 
                active={activeTab === 'activity'} 
                onClick={() => setActiveTab('activity')} 
              />
              <div className="pt-4 mt-4 border-t border-white/5 space-y-1">
                <p className="px-4 text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-2">Analysis</p>
                <SidebarItem icon={History} label="Scan History" />
                <SidebarItem icon={Settings} label="Engine Settings" />
              </div>
            </nav>

            <div className="mt-auto p-4 bg-white/5 rounded-xl border border-white/5">
              <div className="flex items-center gap-3 mb-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <span className="text-sm font-medium">Heuristic AI</span>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">
                Powered by Gemini-3 Neural Analysis for real-time polymorphic threat detection.
              </p>
            </div>
            
            <button 
              onClick={() => setSidebarOpen(false)}
              className="absolute -right-10 top-1/2 -translate-y-1/2 p-2 bg-[#0D0D0F] border border-l-0 border-white/5 rounded-r-lg text-gray-500 hover:text-white transition-colors lg:hidden"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Top Header */}
        <header className="h-16 border-bottom border-white/5 flex items-center justify-between px-8 bg-[#0A0A0B]/80 backdrop-blur-md z-20">
          <div className="flex items-center gap-4">
            {!sidebarOpen && (
              <button 
                onClick={() => setSidebarOpen(true)}
                className="p-2 hover:bg-white/5 rounded-lg transition-colors"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-mono text-gray-400 uppercase tracking-widest">System Status: Protected</span>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Threat Database</span>
              <span className="text-sm text-white font-mono">v12.4.92_REV</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-800 to-gray-900 border border-white/10 flex items-center justify-center">
              <Lock className="w-4 h-4 text-gray-400" />
            </div>
          </div>
        </header>

        {/* Content Area */}
        <section className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
          <div className="max-w-6xl mx-auto space-y-8">
            
            {activeTab === 'dashboard' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <StatCard icon={ShieldCheck} label="Files Verified" value={scans.filter(s => s.type === 'file').length} trend="+12%" />
                  <StatCard icon={Globe} label="Safe URLs" value={scans.filter(s => s.type === 'url' && s.threatLevel === ThreatLevel.CLEAN).length} trend="+4%" />
                  <StatCard icon={AlertTriangle} label="Threats Blocked" value={activities.filter(a => a.status === 'blocked').length} trend="-2%" danger />
                  <StatCard icon={Clock} label="Avg. Scan Time" value="1.4s" trend="Real-time" />
                </div>

                {/* Main Hero Summary */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 bg-[#141416] rounded-2xl border border-white/5 p-6 relative overflow-hidden group">
                    <div className="scan-line animate-scan" style={{ display: isScanning ? 'block' : 'none' }} />
                    <div className="flex justify-between items-start relative z-10 mb-8">
                      <div>
                        <h2 className="text-2xl font-bold tracking-tight mb-2">Real-time Protection Active</h2>
                        <p className="text-gray-400 text-sm max-w-md">
                          The Titan Guard heuristic engine is monitoring all incoming files and network traffic for suspicious behavior.
                        </p>
                      </div>
                      <ShieldCheck className="w-12 h-12 text-emerald-500/40 group-hover:text-emerald-500 transition-colors duration-500" />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 relative z-10">
                      <div className="p-4 bg-white/5 border border-white/5 rounded-xl">
                        <span className="text-[10px] uppercase text-gray-500 font-bold block mb-1">Deep Scan Readiness</span>
                        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden mt-2">
                          <motion.div 
                            initial={{ width: 0 }} 
                            animate={{ width: '92%' }} 
                            className="h-full bg-accent" 
                          />
                        </div>
                        <span className="text-sm font-mono mt-2 block">92.4%</span>
                      </div>
                      <div className="p-4 bg-white/5 border border-white/5 rounded-xl">
                        <span className="text-[10px] uppercase text-gray-500 font-bold block mb-1">Network Latency</span>
                        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden mt-2 text-right">
                          <motion.div 
                            initial={{ width: 0 }} 
                            animate={{ width: '15%' }} 
                            className="h-full bg-emerald-500" 
                          />
                        </div>
                        <span className="text-sm font-mono mt-2 block">12ms</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#141416] rounded-2xl border border-white/5 p-6">
                    <h3 className="font-bold mb-4 flex items-center gap-2">
                      <Zap className="w-4 h-4 text-amber-400" />
                      Recent Scanning
                    </h3>
                    <div className="space-y-4">
                      {scans.slice(0, 3).map(scan => (
                        <div key={scan.id} className="flex items-center justify-between group cursor-pointer hover:bg-white/5 p-2 rounded-lg transition-colors">
                          <div className="flex items-center gap-3">
                            {scan.type === 'file' ? <FileCode className="w-4 h-4 text-gray-500" /> : <Globe className="w-4 h-4 text-gray-500" />}
                            <div className="flex flex-col">
                              <span className="text-xs font-medium truncate w-32">{scan.target}</span>
                              <span className="text-[10px] text-gray-600">{new Date(scan.timestamp).toLocaleTimeString()}</span>
                            </div>
                          </div>
                          <ThreatBadge level={scan.threatLevel} />
                        </div>
                      ))}
                      {scans.length === 0 && (
                        <p className="text-xs text-gray-600 italic py-4 text-center">No recent security scans.</p>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'scanner' && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-8"
              >
                <div className="bg-[#141416] rounded-2xl border border-white/5 p-8 relative overflow-hidden">
                  <AnimatePresence>
                    {isScanning && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-50 bg-[#0A0A0B]/80 backdrop-blur-sm flex flex-col items-center justify-center"
                      >
                        <div className="w-64 h-2 bg-white/10 rounded-full overflow-hidden mb-4">
                          <motion.div 
                            className="h-full bg-accent"
                            style={{ width: `${scanProgress}%` }}
                          />
                        </div>
                        <p className="text-sm font-mono animate-pulse">ANALYZING HEURISTIC PATTERNS...</p>
                        <p className="text-[10px] text-gray-500 mt-2 uppercase tracking-widest leading-relaxed text-center px-12">
                          Comparing code against 42.4M known signatures and conducting AI-driven behavioral prediction.
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <header className="mb-8">
                    <h2 className="text-2xl font-bold mb-2">Advanced Threat Scanner</h2>
                    <p className="text-gray-400 text-sm">Upload code snippets or enter URLs to perform an instant AI-powered security audit.</p>
                  </header>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-gray-500 tracking-widest">
                        <FileCode className="w-3 h-3" />
                        Code / Script Scan
                      </div>
                      <textarea
                        className="w-full h-48 bg-[#0D0D10] border border-white/10 rounded-xl p-4 text-sm font-mono focus:outline-none focus:border-accent/40 transition-colors resize-none placeholder:text-gray-700"
                        placeholder="Paste code or configuration here..."
                        onChange={(e) => {}}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && e.ctrlKey) {
                            handleScan((e.target as HTMLTextAreaElement).value, 'file');
                          }
                        }}
                      />
                      <button 
                        onClick={(e) => {
                          const ta = (e.currentTarget.previousElementSibling as HTMLTextAreaElement);
                          handleScan(ta.value, 'file');
                        }}
                        className="w-full py-3 bg-accent text-white rounded-xl font-bold text-sm shadow-[0_0_20px_rgba(59,130,246,0.2)] hover:shadow-[0_0_30px_rgba(59,130,246,0.3)] transition-all flex items-center justify-center gap-2"
                      >
                        <Search className="w-4 h-4" />
                        Initiate Deep Scan
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-gray-500 tracking-widest">
                        <Globe className="w-3 h-3" />
                        URL Security Check
                      </div>
                      <div className="space-y-2">
                        <input
                          type="text"
                          className="w-full bg-[#0D0D10] border border-white/10 rounded-xl p-4 text-sm font-mono focus:outline-none focus:border-accent/40 transition-colors placeholder:text-gray-700"
                          placeholder="https://example.com/login"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              handleScan((e.target as HTMLInputElement).value, 'url');
                            }
                          }}
                        />
                        <button 
                           onClick={(e) => {
                            const inp = (e.currentTarget.previousElementSibling as HTMLInputElement);
                            handleScan(inp.value, 'url');
                          }}
                          className="w-full py-3 bg-white/5 border border-white/10 text-white rounded-xl font-bold text-sm hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                        >
                          <Globe className="w-4 h-4" />
                          Audit URL Profile
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Scan Results */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-gray-500">Latest Reports</h3>
                  <AnimatePresence>
                    {scans.map((scan, i) => (
                      <motion.div
                        key={scan.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-[#141416] border border-white/5 rounded-2xl overflow-hidden"
                      >
                        <div className="p-6">
                          <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
                            <div className="flex items-center gap-4">
                              <div className={cn(
                                "w-12 h-12 rounded-xl flex items-center justify-center",
                                scan.threatLevel === ThreatLevel.CLEAN ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500"
                              )}>
                                {scan.threatLevel === ThreatLevel.CLEAN ? <ShieldCheck className="w-6 h-6" /> : <ShieldAlert className="w-6 h-6" />}
                              </div>
                              <div>
                                <h4 className="font-bold text-lg">{scan.summary}</h4>
                                <p className="text-xs text-gray-500 truncate w-64 md:w-full">{scan.target}</p>
                              </div>
                            </div>
                            <div className="flex flex-col items-end">
                              <ThreatBadge level={scan.threatLevel} />
                              <span className="text-[10px] text-gray-600 mt-2 font-mono">{new Date(scan.timestamp).toLocaleString()}</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                              <h5 className="text-[10px] uppercase font-bold text-gray-500 tracking-widest flex items-center gap-2">
                                <Activity className="w-3 h-3" />
                                Key Findings
                              </h5>
                              <ul className="space-y-2">
                                {scan.details.map((detail, idx) => (
                                  <li key={idx} className="text-xs text-gray-300 flex items-start gap-2">
                                    <span className="text-accent mt-1">•</span>
                                    <span>{detail}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div className="space-y-3">
                              <h5 className="text-[10px] uppercase font-bold text-gray-500 tracking-widest flex items-center gap-2">
                                <Zap className="w-3 h-3 text-amber-400" />
                                Titan Intelligence Action
                              </h5>
                              <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                                <p className="text-sm font-medium text-amber-200">{scan.recommendation}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="px-6 py-3 bg-white/5 border-t border-white/5 flex justify-between items-center text-[10px] font-mono text-gray-500">
                          <span>THREAT_SCORE: {scan.score}/100</span>
                          <span>ENGINE: GEN_3_HEURISTIC_BETA</span>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}

            {activeTab === 'activity' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="flex justify-between items-center bg-[#141416] p-6 rounded-2xl border border-white/5">
                  <div>
                    <h2 className="text-xl font-bold">Network Activity Stream</h2>
                    <p className="text-sm text-gray-400">Monitoring real-time browser activity and system requests.</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                    </span>
                    <span className="text-xs font-mono text-emerald-400">Live</span>
                  </div>
                </div>

                <div className="bg-[#141416] rounded-2xl border border-white/5 overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-white/5 border-b border-white/5">
                        <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-gray-500">Timestamp</th>
                        <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-gray-500">Action / Payload</th>
                        <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-gray-500">Status</th>
                        <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-gray-500">Origin</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activities.map((activity) => (
                        <tr key={activity.id} className="border-b border-white/5 hover:bg-white/5 transition-colors group">
                          <td className="px-6 py-4 font-mono text-[10px] text-gray-500">{new Date(activity.timestamp).toLocaleTimeString()}</td>
                          <td className="px-6 py-4">
                            <span className="text-sm font-medium">{activity.action}</span>
                          </td>
                          <td className="px-6 py-4">
                            <StatusBadge status={activity.status} />
                          </td>
                          <td className="px-6 py-4 text-xs text-gray-400 font-mono italic group-hover:text-accent transition-colors">{activity.origin}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="p-6 bg-accent/5 border border-accent/20 rounded-2xl">
                  <div className="flex gap-4">
                    <ShieldAlert className="w-6 h-6 text-accent flex-shrink-0" />
                    <div>
                      <h4 className="font-bold text-sm">Automated Quarantine Enabled</h4>
                      <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                        Activity detected with high vulnerability entropy (Score &gt; 85) will be automatically intercepted 
                        and quarantined. Administrator review is required for restoration.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </section>

        {/* Status Bar */}
        <footer className="h-8 border-t border-white/5 bg-[#0D0D0F] flex items-center justify-between px-8 text-[10px] font-mono text-gray-500">
          <div className="flex items-center gap-4">
             <span className="flex items-center gap-1">
               <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
               CPU_LOAD: 12%
             </span>
             <span className="flex items-center gap-1">
               <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
               MEM_USAGE: 4.2GB
             </span>
          </div>
          <div className="flex items-center gap-4 uppercase tracking-widest">
            <span>Scan Mode: Aggressive</span>
            <span className="text-accent">Ready for Commands</span>
          </div>
        </footer>
      </main>
    </div>
  );
}

// --- Specific UI Components ---

function StatCard({ icon: Icon, label, value, trend, danger = false }: any) {
  return (
    <div className="bg-[#141416] rounded-2xl border border-white/5 p-5 group hover:border-white/20 transition-all">
      <div className="flex justify-between items-start mb-4">
        <div className={cn("p-2 rounded-xl", danger ? "bg-rose-500/10 text-rose-500" : "bg-accent/10 text-accent")}>
          <Icon className="w-5 h-5" />
        </div>
        <span className={cn("text-[10px] font-bold px-1.5 py-0.5 rounded", danger ? "text-rose-400 bg-rose-400/10" : "text-emerald-400 bg-emerald-400/10")}>
          {trend}
        </span>
      </div>
      <div>
        <span className="text-3xl font-bold tracking-tighter text-white">{value}</span>
        <p className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mt-1">{label}</p>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: ActivityLog['status'] }) {
  const styles = {
    allowed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    blocked: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    flagged: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  };
  return (
    <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border", styles[status])}>
      {status}
    </span>
  );
}
