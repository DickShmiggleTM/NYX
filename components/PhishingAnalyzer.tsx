import React, { useState } from 'react';
import { analyzePhishingAttempt } from '../services/aiService';

interface PhishingAnalyzerProps {
    activeModel: string;
}

const placeholderText = `From: secure-support@yourbank.co
Subject: Urgent action required on your account!

Dear customer,

We have detected suspicious activity on your account. To protect your funds, please verify your identity immediately by clicking here: http://yourbank-security-update.com/login

Failure to do so within 24 hours will result in account suspension.

Sincerely,
Your Bank Security Team`;

export const PhishingAnalyzer: React.FC<PhishingAnalyzerProps> = ({ activeModel }) => {
    const [text, setText] = useState<string>(placeholderText);
    const [image, setImage] = useState<{ file: File, base64: string } | null>(null);
    const [report, setReport] = useState<string>('// Provide text or an image to analyze.');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [activeTab, setActiveTab] = useState<'text' | 'image'>('text');
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImage({ file, base64: (reader.result as string).split(',')[1] });
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleAnalyze = async () => {
        let content: { text?: string; image?: { mimeType: string; data: string } } = {};
        
        if (activeTab === 'text' && text.trim()) {
            content.text = text.trim();
        } else if (activeTab === 'image' && image) {
            content.image = { mimeType: image.file.type, data: image.base64 };
        } else {
            setReport('// No content provided to analyze.');
            return;
        }

        setIsLoading(true);
        setReport(`// Analyzing with model ${activeModel}...`);
        try {
            const result = await analyzePhishingAttempt(content, activeModel);
            setReport(result);
        } catch (error) {
            setReport(`// Error: Could not complete analysis. See console for details.`);
        } finally {
            setIsLoading(false);
        }
    };
    
    const TabButton: React.FC<{tab: 'text' | 'image', children: React.ReactNode}> = ({ tab, children }) => (
        <button
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1 text-sm rounded-t-md ${activeTab === tab ? 'bg-[var(--title-bar-bg)] border-t border-x border-[var(--border-color)]' : 'bg-black/20'}`}
        >
            {children}
        </button>
    );

    return (
        <div className="h-full w-full flex flex-col gap-2">
            <div className="flex flex-col h-1/2">
                <div className="flex">
                    <TabButton tab="text">Analyze Text</TabButton>
                    <TabButton tab="image">Analyze Image</TabButton>
                </div>
                {activeTab === 'text' ? (
                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        className="flex-1 w-full bg-black/60 p-2 border border-[var(--border-color)] rounded-b-md rounded-tr-md resize-none outline-none"
                    />
                ) : (
                    <div className="flex-1 w-full bg-black/60 p-2 border border-[var(--border-color)] rounded-b-md rounded-tr-md flex items-center justify-center">
                        <input type="file" accept="image/*" onChange={handleFileChange} className="text-sm"/>
                        {image && <p className="text-xs ml-4 truncate">{image.file.name}</p>}
                    </div>
                )}
            </div>
             <button
                onClick={handleAnalyze}
                disabled={isLoading}
                className="w-full py-2 bg-[var(--button-bg-color)] hover:bg-[var(--button-hover-bg-color)] border border-[var(--border-color)] rounded-md transition-colors disabled:opacity-50"
            >
                {isLoading ? 'ANALYZING...' : 'ANALYZE'}
            </button>
            <div className="flex-1 flex flex-col relative bg-black/60 p-2 border border-[var(--border-color)] rounded-md">
                 <p className="text-xs text-[var(--accent-color-3)] mb-1">Phishing Analysis Report:</p>
                 <pre className="flex-1 w-full h-full overflow-auto text-sm whitespace-pre-wrap">{report}</pre>
            </div>
        </div>
    );
};