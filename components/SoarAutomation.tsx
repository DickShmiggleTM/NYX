import React, { useState, useRef, useEffect } from 'react';
import { streamSoarPlaybook } from '../services/aiService';

interface SoarAutomationProps {
    activeModel: string;
}

const placeholderAlert = `CRITICAL: Possible ransomware activity detected on 'workstation-152'. Multiple files being encrypted rapidly. Process 'bad.exe' (PID: 9876) identified.`;

export const SoarAutomation: React.FC<SoarAutomationProps> = ({ activeModel }) => {
    const [alert, setAlert] = useState<string>(placeholderAlert);
    const [playbook, setPlaybook] = useState<string>('// Enter a threat alert to generate and simulate a response playbook.');
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const handleInitiate = async () => {
        if (!alert.trim()) {
            setPlaybook('// Please provide a threat alert.');
            return;
        }
        setIsLoading(true);
        setPlaybook('');
        
        try {
            const stream = streamSoarPlaybook(alert, activeModel);
            for await (const chunk of stream) {
                setPlaybook(prev => prev + chunk);
            }
        } catch (error) {
             setPlaybook(`// Error: Could not generate playbook. See console for details.`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-full w-full flex flex-col gap-2">
            <div className="flex flex-col">
                 <label className="text-xs text-[var(--accent-color-3)] mb-1">Incoming Threat Alert:</label>
                <textarea
                    value={alert}
                    onChange={(e) => setAlert(e.target.value)}
                    rows={4}
                    className="w-full bg-black/60 p-2 border border-[var(--border-color)] rounded-md resize-y outline-none"
                />
            </div>
             <button
                onClick={handleInitiate}
                disabled={isLoading}
                className="w-full py-2 bg-[var(--button-bg-color)] hover:bg-[var(--button-hover-bg-color)] border border-[var(--border-color)] rounded-md transition-colors disabled:opacity-50"
            >
                {isLoading ? 'SIMULATING RESPONSE...' : 'INITIATE AUTOMATED RESPONSE'}
            </button>
            <div className="flex-1 flex flex-col relative bg-black/60 p-2 border border-[var(--border-color)] rounded-md">
                 <p className="text-xs text-[var(--accent-color-3)] mb-1">SOAR Playbook Execution (Simulated):</p>
                 <pre className="flex-1 w-full h-full overflow-auto text-sm whitespace-pre-wrap">
                    {playbook}
                    {isLoading && <span className="w-2 h-3 bg-[var(--primary-text-color)] animate-pulse inline-block ml-1"></span>}
                 </pre>
            </div>
        </div>
    );
};