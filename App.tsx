import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, MessageRole, Settings } from './types';
import { generateContentStream } from './services/geminiService';
import { generateQrCode } from './services/qrService';
import Header from './components/Header';
import ChatMessageComponent from './components/ChatMessage';
import ChatInput from './components/ChatInput';
import WelcomeScreen from './components/WelcomeScreen';
import SettingsModal from './components/SettingsModal';

const App: React.FC = () => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [settings, setSettings] = useState<Settings>({ language: 'English' });
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isHeaderVisible, setIsHeaderVisible] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = async (prompt: string, file: File | null) => {
        if (isLoading) return;

        const userMessage: ChatMessage = {
            id: Date.now(),
            role: MessageRole.USER,
            content: prompt,
            imageUrl: file ? URL.createObjectURL(file) : undefined,
        };

        setMessages(prev => [...prev, userMessage]);
        setIsLoading(true);

        // Handle QR Code command client-side
        if (prompt.startsWith('/qr ')) {
            const qrContent = prompt.substring('/qr '.length);
            try {
                const qrCodeUrl = await generateQrCode(qrContent);
                const modelMessage: ChatMessage = {
                    id: Date.now() + 1,
                    role: MessageRole.MODEL,
                    content: `QR Code for: ${qrContent}`,
                    qrCodeUrl,
                };
                setMessages(prev => [...prev, modelMessage]);
            } catch (error: any) {
                const errorMessage: ChatMessage = {
                    id: Date.now() + 1,
                    role: MessageRole.ERROR,
                    content: error.message || "Failed to generate QR code."
                };
                setMessages(prev => [...prev, errorMessage]);
            }
            setIsLoading(false);
            return;
        }

        // Handle Voice command client-side
        if (prompt.startsWith('/voice ')) {
            const voiceContent = prompt.substring('/voice '.length);
            const modelMessage: ChatMessage = {
                id: Date.now() + 1,
                role: MessageRole.MODEL,
                content: voiceContent,
                isVoice: true,
            };
            setMessages(prev => [...prev, modelMessage]);
            setIsLoading(false);
            return;
        }

        let placeholderContent = "Thinking...";
        if (prompt.startsWith('/image ')) placeholderContent = `Generating image for: ${prompt.substring('/image '.length)}`;
        if (prompt.startsWith('/research ')) placeholderContent = `Performing deep research on: ${prompt.substring('/research '.length)}`;
        if (prompt.startsWith('/mindmap ')) placeholderContent = `Generating mind map for: ${prompt.substring('/mindmap '.length)}`;
        if (prompt.startsWith('/summarize ')) placeholderContent = `Summarizing text...`;
        if (prompt.startsWith('/translate ')) placeholderContent = `Translating text...`;
        if (prompt.startsWith('/explain ')) placeholderContent = `Explaining: ${prompt.substring('/explain '.length)}`;
        if (prompt.startsWith('/opinion ')) placeholderContent = `Formulating an opinion on: ${prompt.substring('/opinion '.length)}`;
        if (prompt.startsWith('/math ')) placeholderContent = `Solving: ${prompt.substring('/math '.length)}`;
        if (prompt.startsWith('/email ')) placeholderContent = `Drafting email...`;
        if (prompt.startsWith('/article ')) placeholderContent = `Writing article...`;
        if (prompt.startsWith('/post ')) placeholderContent = `Creating post...`;
        if (prompt.startsWith('/poem ')) placeholderContent = `Writing poem...`;
        
        const modelMessageId = Date.now() + 1;
        const initialModelMessage: ChatMessage = {
            id: modelMessageId,
            role: MessageRole.MODEL,
            content: file && prompt ? prompt : placeholderContent,
        };
        setMessages(prev => [...prev, initialModelMessage]);

        try {
            const stream = generateContentStream(prompt, file, settings.language);
            let firstChunk = true;

            for await (const event of stream) {
                setMessages(prev => prev.map(msg => {
                    if (msg.id === modelMessageId) {
                        let newContent = (firstChunk || msg.content === placeholderContent) ? '' : msg.content;
                        let newSources = msg.sources || [];
                        let newMindMapData = msg.mindMapData;
                        let newImageUrl = msg.imageUrl;
                        
                        switch(event.type) {
                            case 'text':
                                newContent += event.payload;
                                break;
                            case 'sources':
                                newSources = [...newSources, ...event.payload].filter((v,i,a)=>a.findIndex(t=>(t.uri === v.uri))===i); // Add unique sources
                                break;
                            case 'mindMap':
                                newMindMapData = event.payload;
                                newContent = `Here is the mind map for "${prompt.substring('/mindmap '.length)}":`;
                                break;
                            case 'imageUrl':
                                newImageUrl = event.payload;
                                newContent = msg.content === placeholderContent || !msg.content ? prompt : msg.content;
                                break;
                        }

                        firstChunk = false;
                        return { ...msg, content: newContent, sources: newSources, mindMapData: newMindMapData, imageUrl: newImageUrl };
                    }
                    return msg;
                }));
            }
        } catch (error) {
            console.error("API Error:", error);
            setMessages(prev => prev.map(msg => 
                msg.id === modelMessageId 
                ? { ...msg, role: MessageRole.ERROR, content: 'An error occurred. Please try again.' }
                : msg
            ));
        } finally {
            setIsLoading(false);
        }
    };

    const handleClearChat = () => {
        setMessages([]);
    };

    const handleSettingsChange = (newSettings: Partial<Settings>) => {
        setSettings(prev => ({ ...prev, ...newSettings }));
    };

    const toggleHeaderVisibility = () => {
        setIsHeaderVisible(prev => !prev);
    }

    return (
        <div className="bg-gray-900 text-white min-h-screen flex flex-col font-sans">
            <Header 
                onClearChat={handleClearChat} 
                onOpenSettings={() => setIsSettingsOpen(true)}
                isHeaderVisible={isHeaderVisible}
                onToggleVisibility={toggleHeaderVisibility} 
            />
            {!isHeaderVisible && (
                <button 
                    onClick={toggleHeaderVisibility}
                    className="fixed top-2 right-4 z-20 p-2 bg-gray-800/80 backdrop-blur-sm rounded-full text-gray-400 hover:text-white transition-colors animate-fade-in"
                    aria-label="Show header"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                    </svg>
                </button>
            )}
            <main className="flex-1 overflow-y-auto p-4 md:p-6">
                <div className="container mx-auto max-w-4xl space-y-6">
                    {messages.length === 0 ? (
                        <WelcomeScreen onSendMessage={handleSendMessage} />
                    ) : (
                        messages.map((msg, index) => (
                            <ChatMessageComponent
                                key={msg.id}
                                message={msg}
                                isLoading={isLoading && index === messages.length - 1}
                            />
                        ))
                    )}
                    <div ref={messagesEndRef} />
                </div>
            </main>
            <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
            <SettingsModal 
                isOpen={isSettingsOpen}
                onClose={() => setIsSettingsOpen(false)}
                settings={settings}
                onSettingsChange={handleSettingsChange}
            />
        </div>
    );
};

export default App;