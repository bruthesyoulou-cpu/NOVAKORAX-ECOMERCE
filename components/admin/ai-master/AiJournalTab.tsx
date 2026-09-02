'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { FileText, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';

interface TelemetryLogItem {
  id: string;
  created_at: string;
  event_type: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  message: string;
  details: any;
}

export default function AiJournalTab() {
  const [logs, setLogs] = useState<TelemetryLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('ai_master_telemetry')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);
        
      if (!error && data) {
        setLogs(data as TelemetryLogItem[]);
      }
    } catch (err) {} finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return <span className="px-2 py-0.5 rounded text-[9px] font-black bg-red-500/20 text-red-400 border border-red-500/30">CRITICAL</span>;
      case 'WARNING':
        return <span className="px-2 py-0.5 rounded text-[9px] font-black bg-amber-500/20 text-amber-400 border border-amber-500/30">WARNING</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[9px] font-black bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30">INFO</span>;
    }
  };

  return (
    <div className="p-6 bg-black/30 border border-white/10 rounded-2xl animate-fadeIn space-y-4">
      <div className="flex justify-between items-center border-b border-white/10 pb-4">
        <h3 className="text-lg font-black uppercase text-white flex items-center gap-2">
          <FileText size={20} className="text-[#00E5FF]" /> Journal IA & Télémétrie
        </h3>
        <button
          onClick={fetchLogs}
          disabled={loading}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
        {logs.length === 0 && !loading && (
          <div className="text-center py-8 text-xs text-slate-500">Aucun log enregistré dans la télémétrie.</div>
        )}
        
        {logs.map(log => (
          <div key={log.id} className="bg-black/50 border border-white/5 rounded-xl overflow-hidden transition-all hover:border-white/15">
            <div 
              className="p-4 flex items-center justify-between cursor-pointer"
              onClick={() => setExpandedId(expandedId === log.id ? null : log.id)}
            >
              <div className="flex items-center gap-3">
                {getSeverityBadge(log.severity)}
                <span className="text-[10px] font-mono text-slate-400">
                  {new Date(log.created_at).toLocaleString()}
                </span>
                <span className="text-xs font-bold text-slate-200">{log.event_type}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs text-slate-400 hidden md:block truncate max-w-xs">{log.message}</span>
                {expandedId === log.id ? <ChevronUp size={16} className="text-slate-500" /> : <ChevronDown size={16} className="text-slate-500" />}
              </div>
            </div>

            {expandedId === log.id && (
              <div className="p-4 bg-black/80 border-t border-white/5 space-y-3">
                <p className="text-xs text-white bg-white/5 p-2 rounded">{log.message}</p>
                <div className="bg-[#0A1F44] p-3 rounded-xl border border-[#00E5FF]/20 overflow-x-auto">
                  <pre className="text-[10px] font-mono text-cyan-400">
                    {JSON.stringify(log.details, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
