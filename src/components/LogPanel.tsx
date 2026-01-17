import React, { useRef, useEffect } from 'react';
import { LogEntry } from '../types';
import { Terminal } from 'lucide-react';

interface Props {
  logs: LogEntry[];
}

const LogPanel: React.FC<Props> = ({ logs }) => {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="bg-slate-900 rounded-xl shadow-lg hover:shadow-xl transition-shadow border border-slate-800 flex flex-col h-[500px] overflow-hidden">
      <div className="bg-gradient-to-r from-slate-800 to-slate-700 px-4 py-3 border-b border-slate-700 flex items-center gap-2">
        <Terminal size={16} className="text-slate-400" />
        <h3 className="text-slate-300 font-mono text-sm">运行日志</h3>
      </div>
      <div className="flex-1 overflow-y-auto p-4 font-mono text-xs custom-scrollbar">
        {logs.length === 0 ? (
          <p className="text-slate-600 italic">等待操作...</p>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="mb-1.5 last:mb-0">
              <span className="text-slate-500 mr-2">[{log.timestamp.toLocaleTimeString()}]</span>
              <span className={`
                ${log.type === 'error' ? 'text-red-400' : ''}
                ${log.type === 'warning' ? 'text-yellow-400' : ''}
                ${log.type === 'success' ? 'text-green-400' : ''}
                ${log.type === 'info' ? 'text-slate-300' : ''}
              `}>
                {log.message}
              </span>
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
};

export default LogPanel;
