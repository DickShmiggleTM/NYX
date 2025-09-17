import React, { useState, useRef, useEffect, useCallback } from 'react';
import { streamChatResponse } from '../services/aiService';
import type { ChatMessage } from '../types';

interface ChatProps {
    activeModel: string;
}

const WelcomeMessage: ChatMessage = {
    role: 'model',
    parts: [{ text: "Welcome, Operator. I am Nyx, your AI assistant. How can I help you with your operation today?" }],
};

const CHAT_HISTORY_LIMIT = 15; // Send the last 15 messages for context

export const Chat: React.FC<ChatProps> = ({ activeModel }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([WelcomeMessage]);
    const [input, setInput] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const endOfChatRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        endOfChatRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInput(e.target.value);
    };

    const handleMessageSubmit = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim() === '' || isProcessing) return;

        const userMessage: ChatMessage = { role: 'user', parts: [{ text: input.trim() }] };
        const newHistory = [...messages, userMessage];

        setMessages(newHistory);
        setInput('');
        setIsProcessing(true);

        const modelResponse: ChatMessage = { role: 'model', parts: [{ text: '' }] };
        setMessages(prev => [...prev, modelResponse]);

        try {
            // Send only the recent history to the AI to save tokens
            const historyForApi = newHistory.slice(-CHAT_HISTORY_LIMIT);
            const stream = streamChatResponse(historyForApi, activeModel);
            for await (const chunk of stream) {
                setMessages(prev => prev.map((msg, index) => {
                    // FIX: Type guard to ensure we are working with a text part before accessing .text
                    if (index === prev.length - 1 && msg.parts[0] && 'text' in msg.parts[0]) {
                        return { ...msg, parts: [{ text: msg.parts[0].text + chunk }] };
                    }
                    return msg;
                }));
            }
        } catch (error) {
            console.error(error);
            setMessages(prev => prev.map((msg, index) =>
                index === prev.length - 1
                    ? { ...msg, parts: [{ text: `Error: ${error instanceof Error ? error.message : 'Unknown error'}` }] }
                    : msg
            ));
        } finally {
            setIsProcessing(false);
        }
    }, [input, isProcessing, messages, activeModel]);

    return (
        <div className="h-full w-full flex flex-col">
            <div className="flex-grow overflow-y-auto p-2 space-y-4">
                {messages.map((message, index) => (
                    <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xl p-3 rounded-lg ${message.role === 'user' ? 'bg-[var(--button-bg-color)]' : 'bg-black/40'}`}>
                            {/* FIX: Check if the part is a text part before rendering its content. */}
                            <p className="whitespace-pre-wrap">{'text' in message.parts[0] ? message.parts[0].text : ''}</p>
                        </div>
                    </div>
                ))}
                 {isProcessing && (
                     <div className="flex justify-start">
                         <div className="max-w-xl p-3 rounded-lg bg-black/40">
                            <div className="w-2 h-4 bg-[var(--primary-text-color)] animate-pulse"></div>
                        </div>
                     </div>
                 )}
                <div ref={endOfChatRef} />
            </div>
            <form onSubmit={handleMessageSubmit} className="flex p-2 gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={handleInputChange}
                    placeholder="Message Nyx..."
                    className="flex-grow bg-[var(--input-bg-color)] border border-[var(--border-color)] rounded-md p-2"
                    disabled={isProcessing}
                />
                <button
                    type="submit"
                    disabled={isProcessing}
                    className="px-4 py-2 bg-[var(--button-bg-color)] hover:bg-[var(--button-hover-bg-color)] border border-[var(--border-color)] rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    SEND
                </button>
            </form>
        </div>
    );
};
