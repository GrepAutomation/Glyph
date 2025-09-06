import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, LockToken } from '../types';

interface ChatPanelProps {
    history: ChatMessage[];
    lockedTokens: LockToken[];
    isRefining: boolean;
    onSendMessage: (message: string) => void;
    onLockToggle: (token: LockToken) => void;
    onUndo: () => void;
    onRedo: () => void;
    canUndo: boolean;
    canRedo: boolean;
}

const LockToggle: React.FC<{ label: string; isLocked: boolean; onToggle: () => void; }> = ({ label, isLocked, onToggle }) => (
    <label className="flex items-center space-x-2 cursor-pointer text-xs text-gray-300">
        <input 
            type="checkbox"
            checked={isLocked}
            onChange={onToggle}
            className="form-checkbox h-4 w-4 text-brand-primary bg-gray-600 border-gray-500 rounded focus:ring-brand-primary"
        />
        <span>Lock {label}</span>
    </label>
);

const ChatPanel: React.FC<ChatPanelProps> = ({ 
    history, 
    lockedTokens, 
    isRefining, 
    onSendMessage, 
    onLockToggle,
    onUndo,
    onRedo,
    canUndo,
    canRedo
}) => {
    const [message, setMessage] = useState('');
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [history]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (message.trim() && !isRefining) {
            onSendMessage(message);
            setMessage('');
        }
    };
    
    return (
        <div className="bg-gray-800 p-4 rounded-lg shadow-lg h-[40rem] flex flex-col">
            <h3 className="text-xl font-bold mb-2">Refine</h3>
            
            <div className="flex items-center justify-between gap-4 mb-4 p-2 bg-gray-700/50 rounded-md">
                <div className="flex items-center gap-4">
                    <LockToggle 
                        label="Palette" 
                        isLocked={lockedTokens.includes('palette')} 
                        onToggle={() => onLockToggle('palette')} 
                    />
                    <LockToggle 
                        label="Logo" 
                        isLocked={lockedTokens.includes('logo')} 
                        onToggle={() => onLockToggle('logo')} 
                    />
                    <LockToggle 
                        label="Texture" 
                        isLocked={lockedTokens.includes('texture')} 
                        onToggle={() => onLockToggle('texture')} 
                    />
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={onUndo}
                        disabled={!canUndo || isRefining}
                        className="p-1 rounded-md text-gray-400 hover:bg-gray-600 hover:text-white disabled:text-gray-600 disabled:bg-transparent disabled:cursor-not-allowed transition-colors"
                        aria-label="Undo"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M11 15l-3-3m0 0l3-3m-3 3h8a5 5 0 015 5v1" />
                        </svg>
                    </button>
                    <button
                        onClick={onRedo}
                        disabled={!canRedo || isRefining}
                        className="p-1 rounded-md text-gray-400 hover:bg-gray-600 hover:text-white disabled:text-gray-600 disabled:bg-transparent disabled:cursor-not-allowed transition-colors"
                        aria-label="Redo"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13 15l3-3m0 0l-3-3m3 3H5a5 5 0 00-5 5v1" />
                        </svg>
                    </button>
                </div>
            </div>
            
            <div className="flex-grow overflow-y-auto pr-2 space-y-4 mb-4">
                {history.map((msg, index) => (
                    <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs lg:max-w-sm px-4 py-2 rounded-lg ${msg.role === 'user' ? 'bg-brand-primary text-white' : 'bg-gray-700 text-gray-200'}`}>
                            <p className="text-sm">{msg.content}</p>
                        </div>
                    </div>
                ))}
                 <div ref={chatEndRef} />
            </div>

            <form onSubmit={handleSubmit}>
                <div className="flex items-center bg-gray-700 rounded-md overflow-hidden">
                    <input
                        type="text"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="e.g., 'Make it more minimalist'"
                        className="flex-grow bg-transparent p-3 text-sm text-white focus:outline-none"
                        disabled={isRefining}
                    />
                    <button type="submit" disabled={isRefining || !message.trim()} className="px-4 py-3 bg-brand-primary hover:bg-indigo-700 transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed">
                        {isRefining ? (
                            <div className="w-5 h-5 border-2 border-dashed rounded-full animate-spin border-white"></div>
                        ) : (
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                             <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.428A1 1 0 009.894 15V4.106A1 1 0 0010.894 2.553z" />
                           </svg>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ChatPanel;
