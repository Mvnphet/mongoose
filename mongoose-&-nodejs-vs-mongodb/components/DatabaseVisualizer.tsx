import React from 'react';
import { Person } from '../types';

interface DatabaseVisualizerProps {
  data: Person[];
  highlightedIds?: string[];
}

const DatabaseVisualizer: React.FC<DatabaseVisualizerProps> = ({ data, highlightedIds = [] }) => {
  return (
    <div className="flex flex-col h-full bg-[#0f172a] rounded-lg overflow-hidden border border-slate-700 shadow-xl">
      <div className="bg-slate-950 px-4 py-2 border-b border-slate-700 flex justify-between items-center">
        <div className="flex items-center gap-2">
           <svg className="w-5 h-5 text-mongo-green" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z"/></svg>
           <span className="font-mono text-sm font-semibold text-slate-300">MongoDB Atlas: Cluster0 (Simulated)</span>
        </div>
        <span className="text-xs text-slate-500">{data.length} Documents</span>
      </div>
      <div className="flex-1 overflow-auto p-4 font-mono text-xs">
        {data.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-600">
            <svg className="w-12 h-12 mb-2 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" /></svg>
            <p>Collection 'people' is empty.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.map((doc) => {
              const isHighlighted = highlightedIds.includes(doc._id);
              return (
                <div 
                  key={doc._id} 
                  className={`relative group p-4 rounded bg-slate-900 border transition-all duration-300 ${
                    isHighlighted ? 'border-mongo-green shadow-[0_0_15px_rgba(0,237,100,0.2)] scale-105 z-10' : 'border-slate-800 hover:border-slate-600'
                  }`}
                >
                   <div className="absolute top-2 right-2 text-[10px] text-slate-600">Object</div>
                   <div className="space-y-1">
                      <div className="flex gap-2">
                        <span className="text-purple-400">_id:</span>
                        <span className="text-orange-300 truncate" title={doc._id}>ObjectId("{doc._id}")</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-purple-400">name:</span>
                        <span className="text-green-300">"{doc.name}"</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-purple-400">age:</span>
                        <span className="text-blue-300">{doc.age}</span>
                      </div>
                      <div className="flex gap-2 items-start">
                        <span className="text-purple-400">favoriteFoods:</span>
                        <div className="text-yellow-100 flex flex-wrap gap-1">
                           [
                           {doc.favoriteFoods.map((f, i) => (
                             <span key={i} className="text-green-300">"{f}"{i < doc.favoriteFoods.length - 1 ? ',' : ''}</span>
                           ))}
                           ]
                        </div>
                      </div>
                      {doc.__v !== undefined && (
                        <div className="flex gap-2">
                          <span className="text-purple-400">__v:</span>
                          <span className="text-blue-300">{doc.__v}</span>
                        </div>
                      )}
                   </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default DatabaseVisualizer;