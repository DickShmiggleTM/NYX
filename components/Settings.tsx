import React from 'react';
import { OLLAMA_MODELS } from '../constants';
import type { Theme } from '../types';

interface SettingsProps {
    activeModel: string;
    setActiveModel: (model: string) => void;
    activeTheme: Theme;
    setActiveTheme: (theme: Theme) => void;
}

export const Settings: React.FC<SettingsProps> = ({ activeModel, setActiveModel, activeTheme, setActiveTheme }) => {
    return (
        <div className="h-full w-full p-4 text-[var(--primary-text-color)]">
            <h2 className="text-xl font-bold mb-4 glow">System Settings</h2>

            <div className="mb-6">
                <label htmlFor="model-select" className="block mb-2 text-sm font-medium">
                    Active AI Model (Simulated Ollama)
                </label>
                <p className="text-xs text-[var(--accent-color-3)] mb-2">
                    Select the AI model to use for all operations.
                </p>
                <select
                    id="model-select"
                    value={activeModel}
                    onChange={(e) => setActiveModel(e.target.value)}
                    className="w-full p-2 bg-[var(--input-bg-color)] border border-[var(--border-color)] rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--glow-color)]"
                >
                    {OLLAMA_MODELS.map((model) => (
                        <option key={model.value} value={model.value}>
                            {model.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="mb-6">
                <label className="block mb-2 text-sm font-medium">UI Theme</label>
                <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="theme" value="matrix" checked={activeTheme === 'matrix'} onChange={() => setActiveTheme('matrix')} className="form-radio bg-transparent" />
                        Matrix
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="theme" value="cyberpunk" checked={activeTheme === 'cyberpunk'} onChange={() => setActiveTheme('cyberpunk')} className="form-radio" />
                        Cyberpunk
                    </label>
                </div>
            </div>
            
            <div className="border-t border-[var(--border-color)] pt-4">
                <h3 className="font-bold mb-2">Status</h3>
                <p className="text-sm">Active Model: <span className="font-bold text-[var(--accent-color-1)]">{activeModel}</span></p>
                <p className="text-sm">System Connection: <span className="font-bold text-[var(--accent-color-4)]">Secure</span></p>
            </div>
        </div>
    );
};