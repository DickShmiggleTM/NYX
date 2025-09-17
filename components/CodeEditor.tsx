import React, { useState } from 'react';
import { analyzeCode } from '../services/aiService';

interface CodeEditorProps {
    activeModel: string;
}

const placeholderCode = `// Paste code here to predict vulnerabilities...

function checkUserAccess(user, resource) {
    // This is a simple example.
    // The AI will predict if this code is likely to have flaws
    // based on patterns from known CVEs.
    const query = "SELECT * FROM resources WHERE id = '" + resource.id + "' AND owner = '" + user.id + "'";
    // ... execute query
}
`;

export const CodeEditor: React.FC<CodeEditorProps> = ({ activeModel }) => {
    const [code, setCode] = useState<string>(placeholderCode);
    const [analysis, setAnalysis] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const handleAnalyze = async () => {
        if (!code.trim()) {
            setAnalysis('// No code to analyze.');
            return;
        }
        setIsLoading(true);
        setAnalysis('// Predicting vulnerabilities with model: ' + activeModel + '...');
        try {
            const result = await analyzeCode(code, activeModel);
            setAnalysis(result);
        } catch (error) {
            setAnalysis(`// Error: Could not analyze code. See console for details.`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-full w-full flex flex-col gap-2">
            <div className="flex-1 flex flex-col relative">
                 <textarea
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="flex-1 w-full h-full bg-black/60 p-2 border border-[var(--border-color)] rounded-md resize-none outline-none focus:ring-1 focus:ring-[var(--glow-color)]"
                    placeholder="Paste your code here..."
                />
            </div>
             <button
                onClick={handleAnalyze}
                disabled={isLoading}
                className="w-full py-2 bg-[var(--button-bg-color)] hover:bg-[var(--button-hover-bg-color)] border border-[var(--border-color)] rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isLoading ? 'PREDICTING...' : 'PREDICT VULNERABILITIES'}
            </button>
            <div className="flex-1 flex flex-col relative bg-black/60 p-2 border border-[var(--border-color)] rounded-md">
                <p className="text-xs text-[var(--accent-color-3)] mb-1">AI Vulnerability Prediction Report:</p>
                <pre className="flex-1 w-full h-full overflow-auto text-sm whitespace-pre-wrap">
                    {analysis}
                    {isLoading && analysis.endsWith('...') && <span className="w-2 h-3 bg-[var(--primary-text-color)] animate-pulse inline-block ml-1"></span>}
                </pre>
            </div>
        </div>
    );
};