import React, { useState, useRef, useEffect, useCallback } from 'react';
import { streamSimulatedTerminalOutput } from '../services/aiService';

interface TerminalProps {
    activeModel: string;
}

interface Line {
    id: number;
    type: 'input' | 'output';
    text: string;
}

const WelcomeMessage = `
NYX OS v3.14 (GNU/Linux 5.10.0-8-amd64)
Connected to secure node... Authentication successful.
Welcome, Operator. System ready.
Type 'help' for a list of available simulated commands.
`;

const KNOWN_COMMANDS = [
    'help', 'scan', 'nmap', 'exploit', 'reverse', 'clear', 'ls', 'cd', 'cat', 
    'grep', 'whoami', 'ps', 'netstat', 'ping', 'ssh', 'ftp',
];

export const Terminal: React.FC<TerminalProps> = ({ activeModel }) => {
    const [lines, setLines] = useState<Line[]>(
        WelcomeMessage.trim().split('\n').map((text, i) => ({ id: i, type: 'output', text }))
    );
    const [input, setInput] = useState('');
    const [history, setHistory] = useState<string[]>(() => {
        try {
            const savedHistory = localStorage.getItem('cyberops_terminal_history');
            return savedHistory ? JSON.parse(savedHistory) : [];
        } catch (error) {
            console.error("Failed to load terminal history:", error);
            return [];
        }
    });
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [isProcessing, setIsProcessing] = useState(false);
    const endOfTerminalRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const autocompleteRef = useRef({ suggestions: [] as string[], index: 0 });

    useEffect(() => {
        endOfTerminalRef.current?.scrollIntoView({ behavior: 'auto' });
    }, [lines]);
    
    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInput(e.target.value);
        // Reset autocomplete on manual input
        autocompleteRef.current = { suggestions: [], index: 0 };
    };

    const handleCommandSubmit = useCallback(async () => {
        if (input.trim() === '' || isProcessing) return;

        const command = input.trim();
        const newLines: Line[] = [...lines, { id: Date.now(), type: 'input', text: command }];
        setLines(newLines);
        
        const newHistory = [command, ...history.filter(h => h !== command)].slice(0, 100);
        setHistory(newHistory);
        localStorage.setItem('cyberops_terminal_history', JSON.stringify(newHistory));
        setHistoryIndex(-1);

        if (command.toLowerCase() === 'clear') {
            setLines([]);
            setInput('');
            return;
        }

        setIsProcessing(true);
        setInput('');

        const outputLineId = Date.now() + 1;
        setLines(prev => [...prev, { id: outputLineId, type: 'output', text: '' }]);

        try {
            const stream = streamSimulatedTerminalOutput(command, activeModel);
            for await (const chunk of stream) {
                setLines(prev => prev.map(line =>
                    line.id === outputLineId
                        ? { ...line, text: line.text + chunk }
                        : line
                ));
            }
        } catch (error) {
            console.error(error);
            setLines(prev => prev.map(line =>
                line.id === outputLineId
                    ? { ...line, text: `Error: ${error instanceof Error ? error.message : 'Unknown error'}` }
                    : line
            ));
        } finally {
            setIsProcessing(false);
        }
    }, [input, isProcessing, lines, activeModel, history]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleCommandSubmit();
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (history.length > 0) {
                const newIndex = Math.min(history.length - 1, historyIndex + 1);
                setHistoryIndex(newIndex);
                setInput(history[newIndex] || '');
            }
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (historyIndex > -1) {
                const newIndex = historyIndex - 1;
                setHistoryIndex(newIndex);
                setInput(newIndex >= 0 ? history[newIndex] : '');
            }
        } else if (e.key === 'Tab') {
            e.preventDefault();
            const currentInput = input.trim();
            if (currentInput === '') return;

            let { suggestions, index } = autocompleteRef.current;

            // If suggestions are not there or input changed, generate new ones
            if (suggestions.length === 0 || !suggestions[0].startsWith(currentInput)) {
                suggestions = KNOWN_COMMANDS.filter(cmd => cmd.startsWith(currentInput));
                index = 0;
            }

            if (suggestions.length > 0) {
                setInput(suggestions[index]);
                autocompleteRef.current = { suggestions, index: (index + 1) % suggestions.length };
            }
        }
    };
    
    const focusInput = () => inputRef.current?.focus();

    const Prompt = () => (
        <>
            <span className="text-[var(--accent-color-1)]">operator@nyx</span>
            <span className="text-[var(--accent-color-3)]">:</span>
            <span className="text-[var(--accent-color-2)]">~</span>
            <span className="text-[var(--accent-color-3)]">$ </span>
        </>
    );

    return (
        <div className="h-full w-full bg-black/50 text-sm flex flex-col" onClick={focusInput}>
            <div className="flex-grow overflow-y-auto p-2">
                {lines.map((line) => (
                    <div key={line.id} className="whitespace-pre-wrap break-words">
                        {line.type === 'input' && (
                            <div>
                                <Prompt />
                                <span>{line.text}</span>
                            </div>
                        )}
                        {line.type === 'output' && <span>{line.text}</span>}
                    </div>
                ))}
                {isProcessing && <div className="w-2 h-4 bg-[var(--primary-text-color)] animate-pulse my-1"></div>}
                <div ref={endOfTerminalRef} />
            </div>
            {!isProcessing && (
                <div className="flex p-2">
                    <Prompt />
                    <input
                        ref={inputRef}
                        type="text"
                        value={input}
                        onChange={handleInputChange}
                        onKeyDown={handleKeyDown}
                        className="flex-grow bg-transparent border-none outline-none text-[var(--primary-text-color)] pl-2"
                        autoFocus
                        disabled={isProcessing}
                    />
                </div>
            )}
        </div>
    );
};