import React, { useState, useRef, useEffect, useCallback } from 'react';
import { streamAnomalyDetections } from '../services/aiService';

interface AnomalyDetectorProps {
    activeModel: string;
}

interface LogEntry {
    id: number;
    text: string;
    isAnomaly: boolean;
}

export const AnomalyDetector: React.FC<AnomalyDetectorProps> = ({ activeModel }) => {
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [isMonitoring, setIsMonitoring] = useState(false);
    const endOfLogsRef = useRef<HTMLDivElement>(null);
    const isMonitoringRef = useRef(isMonitoring);
    const streamControllerRef = useRef<boolean>(false); // Used to stop the stream loop

    useEffect(() => {
        isMonitoringRef.current = isMonitoring;
    }, [isMonitoring]);
    
    useEffect(() => {
        endOfLogsRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [logs]);

    const startMonitoring = useCallback(async () => {
        setIsMonitoring(true);
        streamControllerRef.current = true;
        setLogs(prev => [...prev, {id: Date.now(), text: `// Starting real-time anomaly detection with model: ${activeModel}...`, isAnomaly: false}]);

        while (streamControllerRef.current) {
            try {
                const stream = streamAnomalyDetections(activeModel);
                for await (const chunk of stream) {
                    if (!streamControllerRef.current) break; // Check again in case it changed during the stream
                    const lines = chunk.split('\n');
                    const newEntries: LogEntry[] = lines.filter(l => l.trim()).map(line => {
                         const isAnomaly = line.startsWith("!! ANOMALY DETECTED !!");
                         return { id: Date.now() + Math.random(), text: line, isAnomaly };
                    });
                    setLogs(prev => [...prev.slice(-200), ...newEntries]);
                }
            } catch (error) {
                console.error("Anomaly stream error:", error);
                setLogs(prev => [...prev, {id: Date.now(), text: `// STREAM ERROR: ${error}`, isAnomaly: true}]);
                await new Promise(resolve => setTimeout(resolve, 5000)); // wait before retrying
            }
            if(!streamControllerRef.current) break;
            await new Promise(resolve => setTimeout(resolve, 1000)); // small delay between stream fetches
        }
    }, [activeModel]);

    const stopMonitoring = () => {
        setIsMonitoring(false);
        streamControllerRef.current = false;
        setLogs(prev => [...prev, {id: Date.now(), text: '// Monitoring stopped by user.', isAnomaly: false}]);
    };
    
    // Cleanup on component unmount
    useEffect(() => {
        return () => {
            streamControllerRef.current = false;
        };
    }, []);

    return (
        <div className="h-full w-full flex flex-col gap-2">
            <div className="flex items-center gap-2">
                <button
                    onClick={isMonitoring ? stopMonitoring : startMonitoring}
                    className="w-full py-2 bg-[var(--button-bg-color)] hover:bg-[var(--button-hover-bg-color)] border border-[var(--border-color)] rounded-md transition-colors"
                >
                    {isMonitoring ? 'STOP MONITORING' : 'START REAL-TIME MONITORING'}
                </button>
            </div>
            <div className="flex-1 flex flex-col relative bg-black/60 p-2 border border-[var(--border-color)] rounded-md mt-2">
                 <p className="text-xs text-[var(--accent-color-3)] mb-1">Live Network Event Stream:</p>
                 <div className="flex-1 w-full h-full overflow-auto text-sm font-mono">
                    {logs.map(log => (
                        <p key={log.id} className={`whitespace-pre-wrap break-all ${log.isAnomaly ? 'text-red-400 glow' : ''}`}>
                            {log.text}
                        </p>
                    ))}
                    <div ref={endOfLogsRef} />
                </div>
            </div>
        </div>
    );
};
