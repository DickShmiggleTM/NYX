import React, { useState } from 'react';
import { inspectWebpage } from '../services/aiService';

interface WebInspectorProps {
    activeModel: string;
}

export const WebInspector: React.FC<WebInspectorProps> = ({ activeModel }) => {
    const [url, setUrl] = useState<string>('https://example.com');
    const [report, setReport] = useState<string>('// Enter a URL and run inspection to see the security report.');
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const handleInspect = async () => {
        if (!url.trim()) {
            setReport('// Please enter a valid URL.');
            return;
        }
        setIsLoading(true);
        setReport(`// Initiating simulated security scan on ${url} with model ${activeModel}...`);
        try {
            const result = await inspectWebpage(url, activeModel);
            setReport(result);
        } catch (error) {
             setReport(`// Error: Could not inspect URL. See console for details.`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-full w-full flex flex-col gap-2">
            <div className="flex items-center gap-2">
                <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="flex-grow bg-[var(--input-bg-color)] border border-[var(--border-color)] rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[var(--glow-color)]"
                />
                <button
                    onClick={handleInspect}
                    disabled={isLoading}
                    className="px-4 py-2 bg-[var(--button-bg-color)] hover:bg-[var(--button-hover-bg-color)] border border-[var(--border-color)] rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isLoading ? 'INSPECTING...' : 'INSPECT'}
                </button>
            </div>
            <div className="flex-1 flex flex-col relative bg-black/60 p-2 border border-[var(--border-color)] rounded-md mt-2">
                 <p className="text-xs text-[var(--accent-color-3)] mb-1">Simulated Security Report:</p>
                 <pre className="flex-1 w-full h-full overflow-auto text-sm whitespace-pre-wrap">
                    {report}
                     {isLoading && report.endsWith('...') && <span className="w-2 h-3 bg-[var(--primary-text-color)] animate-pulse inline-block ml-1"></span>}
                </pre>
            </div>
        </div>
    );
};