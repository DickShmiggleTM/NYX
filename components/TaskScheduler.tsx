import React, { useState, useEffect, useRef } from 'react';
import type { ScheduledTask } from '../types';

const initialTasks: ScheduledTask[] = [
    { id: 1, name: 'Network Ping', command: 'ping 192.168.1.1 -c 10', interval: 60, enabled: true },
    { id: 2, name: 'Log Cleanup', command: 'rm /var/log/*.tmp', interval: 3600, enabled: false },
    { id: 3, name: 'Vulnerability Scan', command: 'nmap -sV --script=vuln 10.0.0.0/24', interval: 86400, enabled: true },
];

export const TaskScheduler: React.FC = () => {
    const [tasks, setTasks] = useState<ScheduledTask[]>(initialTasks);
    const [logs, setLogs] = useState<string[]>(['Task scheduler initialized.']);
    const timers = useRef<NodeJS.Timeout[]>([]);

    useEffect(() => {
        // Clear existing timers
        timers.current.forEach(clearTimeout);
        timers.current = [];

        tasks.forEach(task => {
            if (task.enabled) {
                const timer = setInterval(() => {
                    setLogs(prev => [...prev.slice(-100), `[${new Date().toLocaleTimeString()}] EXECUTING: ${task.name} > ${task.command}`]);
                }, task.interval * 1000);
                timers.current.push(timer);
            }
        });

        return () => timers.current.forEach(clearTimeout);
    }, [tasks]);

    const toggleTask = (id: number) => {
        setTasks(prev => prev.map(t => t.id === id ? { ...t, enabled: !t.enabled } : t));
    };
    
    const deleteTask = (id: number) => {
        setTasks(prev => prev.filter(t => t.id !== id));
    };

    return (
        <div className="h-full w-full flex flex-col gap-4 text-sm">
            <div>
                <h3 className="font-bold glow mb-2">Scheduled Tasks</h3>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                    {tasks.map(task => (
                        <div key={task.id} className="p-2 bg-black/40 rounded-md border border-[var(--border-color)] flex justify-between items-center">
                            <div>
                                <p className="font-bold">{task.name} <span className="text-xs text-[var(--accent-color-3)]">(every {task.interval}s)</span></p>
                                <p className="font-mono text-xs">{task.command}</p>
                            </div>
                            <div className="flex gap-2 items-center">
                                <span className={`px-2 py-1 text-xs rounded ${task.enabled ? 'bg-green-500/50' : 'bg-red-500/50'}`}>
                                    {task.enabled ? 'ENABLED' : 'DISABLED'}
                                </span>
                                <button onClick={() => toggleTask(task.id)} className="px-2 py-1 text-xs bg-[var(--button-bg-color)] hover:bg-[var(--button-hover-bg-color)] rounded">
                                    {task.enabled ? 'DISABLE' : 'ENABLE'}
                                </button>
                                <button onClick={() => deleteTask(task.id)} title="Delete" className="text-xs text-red-400 hover:text-red-300">🗑️</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div className="flex-1 flex flex-col border-t border-[var(--border-color)] pt-2">
                <h3 className="font-bold glow mb-2">Execution Log</h3>
                <div className="flex-1 bg-black/60 p-2 border border-[var(--border-color)] rounded-md overflow-y-auto">
                    {logs.map((log, i) => (
                        <p key={i} className="whitespace-pre-wrap font-mono text-xs">{log}</p>
                    ))}
                </div>
            </div>
        </div>
    );
};
