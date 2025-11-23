import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';

interface ConsolePanelProps {
  logs: LogEntry[];
}

const ConsolePanel: React.FC<ConsolePanelProps> = ({ logs }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="bg-[#0c0c0c] border-t border-slate-800 h-48 flex flex-col font-mono text-xs">
      <div className="px-4 py-1 bg-slate-900 border-b border-slate-800 text-slate-400 flex justify-between">
        <span>Terminal / Console Output</span>
        <span className="text-[10px] uppercase tracking-wider">Node v18.x (Simulated)</span>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {logs.length === 0 && <div className="text-slate-600 italic px-2">Waiting for commands...</div>}
        {logs.map((log) => (
          <div key={log.id} className="flex gap-2 items-start px-2 py-0.5 hover:bg-white/5 rounded">
            <span className="text-slate-500 shrink-0">[{log.timestamp.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' })}]</span>
            <div className="break-all">
              {log.type === 'query' && <span className="text-blue-400 font-bold mr-2">➜</span>}
              {log.type === 'success' && <span className="text-mongo-green font-bold mr-2">✔</span>}
              {log.type === 'error' && <span className="text-red-500 font-bold mr-2">✘</span>}
              <span className={
                log.type === 'error' ? 'text-red-400' :
                log.type === 'success' ? 'text-green-100' :
                log.type === 'query' ? 'text-blue-300' : 'text-slate-300'
              }>
                {log.message}
              </span>
              {log.details && (
                <div className="ml-4 mt-1 text-slate-500 whitespace-pre-wrap">
                  {typeof log.details === 'object' ? JSON.stringify(log.details, null, 2) : String(log.details)}
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default ConsolePanel;