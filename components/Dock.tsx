import React from 'react';
import type { Tool } from '../types';
import { TOOL_DEFINITIONS } from '../constants';

interface DockProps {
    onOpenWindow: (tool: Tool) => void;
}

export const Dock: React.FC<DockProps> = ({ onOpenWindow }) => {
    return (
        <div className="absolute bottom-0 left-0 right-0 h-16 flex justify-center items-center z-50">
            <div className="flex items-center justify-center gap-2 p-2 rounded-lg bg-[var(--window-bg-color)] border border-[var(--border-color)]">
                {TOOL_DEFINITIONS.map(({ tool, title, icon }) => (
                     <button
                        key={tool}
                        onClick={() => onOpenWindow(tool)}
                        className="w-20 h-12 flex flex-col items-center justify-center text-[var(--primary-text-color)] hover:bg-[var(--button-hover-bg-color)] rounded-md transition-colors duration-200"
                        title={title}
                    >
                        <span className="text-2xl">{icon}</span>
                        <span className="text-xs truncate">{title}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};