import React, { useState, useEffect, useCallback } from 'react';
import { STEPS, INITIAL_DB_DATA } from './constants';
import { Person, StepType, LogEntry } from './types';
import StepNavigator from './components/StepNavigator';
import DatabaseVisualizer from './components/DatabaseVisualizer';
import ConsolePanel from './components/ConsolePanel';
import { getGeminiExplanation } from './services/geminiService';

const generateId = () => Math.random().toString(16).slice(2, 10) + Math.random().toString(16).slice(2, 10) + Math.random().toString(16).slice(2, 10);

const App: React.FC = () => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [mockDb, setMockDb] = useState<Person[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [highlightedIds, setHighlightedIds] = useState<string[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);

  const currentStep = STEPS[currentStepIndex];

  const addLog = (type: LogEntry['type'], message: string, details?: any) => {
    setLogs(prev => [...prev, {
      id: generateId(),
      timestamp: new Date(),
      type,
      message,
      details
    }]);
  };

  // Reset highlighted IDs when step changes
  useEffect(() => {
    setHighlightedIds([]);
    setAiExplanation(null);
  }, [currentStepIndex]);

  const handleAiAsk = async () => {
    if (!currentStep) return;
    setAiLoading(true);
    setAiExplanation(null);
    try {
      const explanation = await getGeminiExplanation(currentStep.title, currentStep.codeSnippet);
      setAiExplanation(explanation);
    } catch (e) {
      setAiExplanation("Error connecting to AI.");
    } finally {
      setAiLoading(false);
    }
  };

  // Simulation Logic based on Step ID
  const executeStepAction = useCallback(() => {
    setHighlightedIds([]);
    
    switch (currentStep.id) {
      case StepType.SETUP:
        addLog('info', 'Connecting to MongoDB Atlas...');
        setTimeout(() => addLog('success', 'Connected successfully to Cluster0.'), 800);
        break;

      case StepType.SCHEMA:
        addLog('info', 'Compiling Schema...');
        addLog('success', "Model 'Person' created and ready.");
        break;

      case StepType.CREATE_INSTANCE:
        const newPerson: Person = {
          _id: generateId(),
          name: "John Doe",
          age: 25,
          favoriteFoods: ["Pizza", "Burger"],
          __v: 0
        };
        addLog('query', 'Saving new person...');
        setMockDb(prev => [...prev, newPerson]);
        setHighlightedIds([newPerson._id]);
        addLog('success', 'Document saved:', newPerson);
        break;

      case StepType.CREATE_MANY:
        const arrayOfPeople: Person[] = [
          { _id: generateId(), name: "Mary", age: 30, favoriteFoods: ["Sushi", "Burritos"], __v: 0 },
          { _id: generateId(), name: "Mary", age: 18, favoriteFoods: ["Steak"], __v: 0 },
          { _id: generateId(), name: "Bob", age: 50, favoriteFoods: ["Burritos", "Tacos"], __v: 0 }
        ];
        addLog('query', `Person.create([...${arrayOfPeople.length} items])`);
        setMockDb(prev => [...prev, ...arrayOfPeople]);
        setHighlightedIds(arrayOfPeople.map(p => p._id));
        addLog('success', `${arrayOfPeople.length} documents inserted.`);
        break;

      case StepType.FIND:
        addLog('query', 'Person.find({ name: "Mary" })');
        const marys = mockDb.filter(p => p.name === "Mary");
        setHighlightedIds(marys.map(p => p._id));
        addLog('success', `Found ${marys.length} documents.`, marys);
        break;

      case StepType.FIND_ONE:
        addLog('query', 'Person.findOne({ favoriteFoods: "Sushi" })');
        const sushiLover = mockDb.find(p => p.favoriteFoods.includes("Sushi"));
        if (sushiLover) {
          setHighlightedIds([sushiLover._id]);
          addLog('success', 'Found document:', sushiLover);
        } else {
          addLog('error', 'No match found.');
        }
        break;

      case StepType.FIND_BY_ID:
        if (mockDb.length === 0) {
          addLog('error', 'Database is empty. Add people first.');
          return;
        }
        const randomId = mockDb[Math.floor(Math.random() * mockDb.length)]._id;
        addLog('query', `Person.findById("${randomId}")`);
        const found = mockDb.find(p => p._id === randomId);
        if (found) {
          setHighlightedIds([found._id]);
          addLog('success', 'Document retrieved.', found);
        }
        break;

      case StepType.UPDATE_CLASSIC:
         if (mockDb.length === 0) {
          addLog('error', 'Database empty.');
          return;
        }
        // Pick a random person to update
        const toUpdateId = mockDb[0]._id;
        addLog('query', `Finding ID ${toUpdateId} and pushing 'hamburger'...`);
        
        setMockDb(prev => prev.map(p => {
          if (p._id === toUpdateId) {
            const updated = { ...p, favoriteFoods: [...p.favoriteFoods, "hamburger"] };
            addLog('success', 'Document updated & saved.', updated);
            setHighlightedIds([updated._id]);
            return updated;
          }
          return p;
        }));
        break;

      case StepType.FIND_ONE_UPDATE:
        addLog('query', 'Person.findOneAndUpdate({ name: "John Doe" }, { age: 20 }, { new: true })');
        let foundUpdate = false;
        setMockDb(prev => {
           const nextState = prev.map(p => {
             if (p.name === "John Doe" && !foundUpdate) {
               foundUpdate = true; // Only update first match for findOne
               return { ...p, age: 20 };
             }
             return p;
           });
           
           if(foundUpdate) {
             const updatedDoc = nextState.find(p => p.name === "John Doe" && p.age === 20);
             if(updatedDoc) {
                setHighlightedIds([updatedDoc._id]);
                addLog('success', 'Result:', updatedDoc);
             }
           } else {
             addLog('error', 'No "John Doe" found to update.');
           }
           return nextState;
        });
        break;

      case StepType.DELETE_BY_ID:
         if (mockDb.length === 0) return addLog('error', 'Nothing to delete.');
         const victim = mockDb[mockDb.length - 1]; // Delete last added
         addLog('query', `Person.findByIdAndRemove("${victim._id}")`);
         setMockDb(prev => prev.filter(p => p._id !== victim._id));
         addLog('success', 'Document removed.', victim);
         break;

      case StepType.REMOVE_MANY:
        addLog('query', 'Person.remove({ name: "Mary" })');
        const countBefore = mockDb.length;
        const newDb = mockDb.filter(p => p.name !== "Mary");
        const deletedCount = countBefore - newDb.length;
        setMockDb(newDb);
        addLog('success', `Operation complete.`, { n: deletedCount, ok: 1, deletedCount });
        break;

      case StepType.CHAIN_QUERY:
        addLog('query', 'Person.find({ favoriteFoods: "Burritos" }).sort({ name: 1 }).limit(2).select("-age")');
        // Simulate Chain
        let result = mockDb
          .filter(p => p.favoriteFoods.includes("Burritos"))
          .sort((a, b) => a.name.localeCompare(b.name))
          .slice(0, 2);
        
        // Simulate select(-age) by mapping
        const projected = result.map(({age, ...rest}) => rest);
        
        if (result.length > 0) {
          setHighlightedIds(result.map(p => p._id));
          addLog('success', 'Chain result:', projected);
        } else {
          addLog('info', 'No documents matched query criteria.');
        }
        break;
    }
  }, [currentStep.id, mockDb]);

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-200 font-sans">
      {/* Header */}
      <header className="h-14 bg-slate-900 border-b border-slate-700 flex items-center px-6 justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-mongo-green/20 flex items-center justify-center border border-mongo-green">
             <span className="text-mongo-green font-bold text-lg">M</span>
          </div>
          <h1 className="font-bold text-lg tracking-tight text-white">Mongoose Interactive Mastery</h1>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <a href="#" className="text-slate-400 hover:text-white transition-colors">Documentation</a>
          <span className="bg-mongo-green/10 text-mongo-green px-3 py-1 rounded-full text-xs font-mono font-bold border border-mongo-green/30">
            CHECKPOINT: LIVE
          </span>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Nav */}
        <StepNavigator 
          steps={STEPS} 
          currentStepIndex={currentStepIndex} 
          onStepClick={setCurrentStepIndex} 
        />

        {/* Workspace */}
        <main className="flex-1 flex flex-col min-w-0 bg-[#0c0c0c]">
          
          <div className="flex-1 flex overflow-hidden">
            {/* Left: Instruction & Control */}
            <div className="w-1/2 flex flex-col border-r border-slate-800">
              
              {/* Instruction Panel */}
              <div className="p-6 border-b border-slate-800 bg-slate-900/30">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold text-white">{currentStep.title}</h2>
                  <span className="text-xs text-slate-500 font-mono">STEP {currentStepIndex + 1}/{STEPS.length}</span>
                </div>
                <p className="text-slate-300 leading-relaxed mb-6">{currentStep.description}</p>
                
                <div className="flex gap-3">
                  <button 
                    onClick={executeStepAction}
                    className="bg-mongo-green hover:bg-green-400 text-mongo-dark font-bold px-5 py-2.5 rounded shadow-lg shadow-green-900/20 active:translate-y-0.5 transition-all flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    {currentStep.actionLabel}
                  </button>

                  <button 
                    onClick={handleAiAsk}
                    disabled={aiLoading}
                    className="bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/50 font-medium px-4 py-2.5 rounded transition-all flex items-center gap-2"
                  >
                     {aiLoading ? (
                       <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                     ) : (
                       <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                     )}
                     Explain with Gemini
                  </button>
                </div>
              </div>

              {/* Code Editor View */}
              <div className="flex-1 bg-[#1e1e1e] p-4 font-mono text-sm overflow-auto relative group">
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-700 text-xs px-2 py-1 rounded">JavaScript</div>
                <pre className="text-blue-100 whitespace-pre-wrap">{currentStep.codeSnippet}</pre>
              </div>

              {/* AI Explanation Area */}
              {aiExplanation && (
                 <div className="bg-blue-900/20 border-t border-blue-800/50 p-4 animate-in fade-in slide-in-from-bottom-2">
                    <div className="flex items-start gap-3">
                       <div className="p-1.5 bg-blue-500 rounded-lg mt-1">
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>
                       </div>
                       <div>
                         <h4 className="font-bold text-blue-300 text-sm mb-1">Gemini Explanation</h4>
                         <p className="text-slate-300 text-sm leading-relaxed">{aiExplanation}</p>
                       </div>
                    </div>
                 </div>
              )}
            </div>

            {/* Right: DB & Logs */}
            <div className="w-1/2 flex flex-col bg-slate-900">
              <div className="flex-1 p-4 overflow-hidden">
                <DatabaseVisualizer data={mockDb} highlightedIds={highlightedIds} />
              </div>
              <ConsolePanel logs={logs} />
            </div>

          </div>
        </main>
      </div>
    </div>
  );
};

export default App;