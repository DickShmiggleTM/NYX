import React, { useState } from 'react';
import { huntForThreats } from '../services/aiService';

interface ThreatHunterProps {
    activeModel: string;
}

const placeholderQuery = "Persistence via scheduled task (T1053.005)";

export const ThreatHunter: React.FC<ThreatHunterProps> = ({ activeModel }) => {
    const [query, setQuery] = useState<string>('');
    const [report, setReport] = useState<string>('// Enter a threat to hunt for and initiate the scan. Examples: "lateral movement via RDP", "powershell download cradle", "MITRE ATT&CK T1059.001"');
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const handleHunt = async () => {
        const finalQuery = query.trim() || placeholderQuery;
        if (!finalQuery) {
            setReport('// Please enter a threat to hunt for.');
            return;
        }
        setIsLoading(true);
        setReport(`// Hunting for signs of "${finalQuery}" with model ${activeModel}...`);
        try {
            const result = await huntForThreats(finalQuery, activeModel);
            setReport(result);
        } catch (error) {
             setReport(`// Error: Could not complete hunt. See console for details.`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-full w-full flex flex-col gap-2">
            <div className="flex items-center gap-2">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={placeholderQuery}
                    className="flex-grow bg-[var(--input-bg-color)] border border-[var(--border-color)] rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[var(--glow-color)]"
                />
                <button
                    onClick={handleHunt}
                    disabled={isLoading}
                    className="px-4 py-2 bg-[var(--button-bg-color)] hover:bg-[var(--button-hover-bg-color)] border border-[var(--border-color)] rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isLoading ? 'HUNTING...' : 'HUNT'}
                </button>
            </div>
            <div className="flex-1 flex flex-col relative bg-black/60 p-2 border border-[var(--border-color)] rounded-md mt-2">
                 <p className="text-xs text-[var(--accent-color-3)] mb-1">Threat Hunting Report:</p>
                 <pre className="flex-1 w-full h-full overflow-auto text-sm whitespace-pre-wrap">
                    {report}
                     {isLoading && report.endsWith('...') && <span className="w-2 h-3 bg-[var(--primary-text-color)] animate-pulse inline-block ml-1"></span>}
                </pre>
            </div>
        </div>
    );
};