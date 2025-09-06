import React, { useState, useRef, useEffect } from 'react';
import CommandSuggestions, { Command } from './CommandSuggestions';

const ImageCmdIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" /></svg>;
const ResearchCmdIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0-2.918-2.918" /></svg>;
const MindMapCmdIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" /></svg>;
const QRCmdIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 3.75 9.375v-4.5ZM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 0 1-1.125-1.125v-4.5ZM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 13.5 9.375v-4.5Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 6.75h.75v.75h-.75v-.75ZM6.75 16.5h.75v.75h-.75v-.75ZM16.5 6.75h.75v.75h-.75v-.75ZM13.5 13.5h.75v.75h-.75v-.75ZM13.5 19.5h.75v.75h-.75v-.75ZM19.5 13.5h.75v.75h-.75v-.75ZM19.5 19.5h.75v.75h-.75v-.75ZM16.5 16.5h.75v.75h-.75v-.75Z" /></svg>;
const SummarizeCmdIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" /></svg>;
const TranslateCmdIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 21l5.25-11.25L21 21m-9-3h7.5M3 5.621a48.474 48.474 0 016-.371m0 0c1.12 0 2.233.038 3.334.114M9 5.25V3m3.334 2.364C13.18 7.061 14.122 7.5 15 7.5h6M9 11.25a48.473 48.473 0 016-.371m0 0c1.12 0 2.233.038 3.334.114M9 11.25V9m3.334 2.364c.547.07 1.086.134 1.666.186m-1.666-.186V9m6 6.75a48.474 48.474 0 01-6 .371m0 0c-1.12 0-2.233-.038-3.334-.114m9.334-2.25v2.25M9 17.25a48.473 48.473 0 01-6 .371m0 0c-1.12 0-2.233-.038-3.334-.114m9.334-2.25v2.25" /></svg>;
const ExplainCmdIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" /></svg>;
const OpinionCmdIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.455.09-.934 0-1.402 0-.162.009-.32.027-.476l.044-.372c.081-.676.152-1.342.23-2.004a1.8 1.8 0 01.445-1.032 5.625 5.625 0 013.282-2.786 9.035 9.035 0 003.85-2.26c.071-.084.071-.204 0-.288-.362-.43-.724-.86-1.087-1.291a5.97 5.97 0 01-1.637-3.217c-.209-1.229-.418-2.458-.626-3.687a2.25 2.25 0 012.18-2.695c.204 0 .408.016.612.048a4.5 4.5 0 013.453 4.162c.157 1.258.313 2.517.47 3.775a5.97 5.97 0 01-1.637 3.217c-.362.43-.724.86-1.087 1.291-.071.084-.071.204 0 .288a9.035 9.035 0 003.85 2.26 5.625 5.625 0 013.282 2.786 1.8 1.8 0 01.445 1.032c.078.662.149 1.328.23 2.004l.044.372c.018.156.027.314.027.476 0 .468-.009.947-.027 1.402a5.97 5.97 0 01-.474 2.087 4.48 4.48 0 00.978 2.025 5.969 5.969 0 01-.474.065 9.764 9.764 0 01-2.555.337c-4.97 0-9-3.694-9-8.25z" /></svg>;
const MathCmdIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 15.75V18m-7.5-6.75h.008v.008H8.25v-.008zm0 3h.008v.008H8.25v-.008zm0 3h.008v.008H8.25v-.008zm3-6h.008v.008H11.25v-.008zm0 3h.008v.008H11.25v-.008zm0 3h.008v.008H11.25v-.008zm3-6h.008v.008H14.25v-.008zm0 3h.008v.008H14.25v-.008zM4.5 21V5.75A2.25 2.25 0 016.75 3.5h10.5A2.25 2.25 0 0119.5 5.75V21" /></svg>;
const VoiceCmdIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m12 7.5v-1.5a6 6 0 0 0-6-6m-6 17.25v-1.5A2.625 2.625 0 0 1 5.25 18h13.5A2.625 2.625 0 0 1 21 20.25v1.5M12 18.75a.375.375 0 0 0 .375-.375V6.108c0-.206-.168-.375-.375-.375a.375.375 0 0 0-.375.375v12.267c0 .207.168.375.375.375Z" /></svg>;
const EmailCmdIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" /></svg>;
const ArticleCmdIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" /></svg>;
const PostCmdIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" /></svg>;
const PoemCmdIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" /></svg>;

const commands: Command[] = [
  { name: '/image', description: 'Generate an image from a text prompt', placeholder: 'a cat on a skateboard', icon: <ImageCmdIcon /> },
  { name: '/research', description: 'Perform deep research on a topic using Google Search', placeholder: 'the future of AI', icon: <ResearchCmdIcon /> },
  { name: '/mindmap', description: 'Create a mind map for a concept or idea', placeholder: 'how to learn React', icon: <MindMapCmdIcon /> },
  { name: '/qr', description: 'Generate a QR code from a URL or text', placeholder: 'https://google.com', icon: <QRCmdIcon /> },
  { name: '/voice', description: 'Generate voice from text and download it', placeholder: '<text to speak>', icon: <VoiceCmdIcon /> },
  { name: '/summarize', description: 'Summarize selected or pasted text', placeholder: '<text to summarize>', icon: <SummarizeCmdIcon /> },
  { name: '/translate', description: 'Translate text into another language', placeholder: 'to <language>: <text>', icon: <TranslateCmdIcon /> },
  { name: '/explain', description: 'Explain a concept step by step', placeholder: '<concept>', icon: <ExplainCmdIcon /> },
  { name: '/opinion', description: 'Give AI’s opinion or suggestion', placeholder: '<topic>', icon: <OpinionCmdIcon /> },
  { name: '/math', description: 'Solve a math problem', placeholder: '<math problem>', icon: <MathCmdIcon /> },
  { name: '/email', description: 'Generate an email from a prompt', placeholder: 'to my boss about my vacation', icon: <EmailCmdIcon /> },
  { name: '/article', description: 'Generate an article on a topic', placeholder: 'the history of the internet', icon: <ArticleCmdIcon /> },
  { name: '/post', description: 'Generate a social media post', placeholder: 'about a new product launch', icon: <PostCmdIcon /> },
  { name: '/poem', description: 'Generate a poem from a prompt', placeholder: 'about the beauty of nature', icon: <PoemCmdIcon /> },
];

interface ChatInputProps {
  onSendMessage: (message: string, file: File | null) => void;
  isLoading: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
  const [prompt, setPrompt] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [filteredCommands, setFilteredCommands] = useState<Command[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${scrollHeight}px`;
    }
  }, [prompt]);

  useEffect(() => {
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setPreviewUrl(null);
  }, [file]);

  const handleSendMessage = () => {
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt && !file) return;
    onSendMessage(trimmedPrompt, file);
    setPrompt('');
    setFile(null);
    setFilteredCommands([]);
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setPrompt(value);
    
    if (value.startsWith('/') && !value.substring(1).includes(' ')) {
        const commandQuery = value.substring(1).toLowerCase();
        const matchingCommands = commands.filter(cmd => 
            cmd.name.substring(1).toLowerCase().startsWith(commandQuery)
        ).sort((a,b) => a.name.localeCompare(b.name));
        setFilteredCommands(matchingCommands);
    } else {
        setFilteredCommands([]);
    }
  };

  const handleSelectCommand = (command: string) => {
    setPrompt(command + ' ');
    setFilteredCommands([]);
    textareaRef.current?.focus();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };
  
  const removeFile = () => {
    setFile(null);
    if(fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="bg-gray-900/80 backdrop-blur-sm border-t border-gray-700/50 p-4 sticky bottom-0">
      <div className="container mx-auto max-w-4xl relative">
        {filteredCommands.length > 0 && <CommandSuggestions commands={filteredCommands} onSelect={handleSelectCommand} />}
        {previewUrl && (
          <div className="relative w-24 h-24 mb-2 p-1 border border-gray-600 rounded-lg bg-gray-800">
            <img src={previewUrl} alt="Preview" className="w-full h-full object-cover rounded" />
            <button 
              onClick={removeFile}
              className="absolute -top-2 -right-2 w-6 h-6 bg-gray-700 rounded-full text-white flex items-center justify-center hover:bg-red-500 transition-colors"
              aria-label="Remove image"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        )}
        <div className="flex items-end gap-3 bg-gray-800/70 border border-gray-700/60 rounded-xl p-1.5">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex-shrink-0 w-10 h-10 flex items-center justify-center text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-gray-700/50"
            aria-label="Attach image"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l10.94-10.94A3.375 3.375 0 1118.375 7.5l-10.94 10.94a1.125 1.125 0 11-1.591-1.591l10.94-10.94A3.375 3.375 0 0118.375 7.5z" /></svg>
          </button>
          <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />

          <textarea
            ref={textareaRef}
            value={prompt}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Type a message or / for commands..."
            className="w-full bg-transparent resize-none focus:outline-none text-gray-200 placeholder-gray-500 max-h-48 py-2 px-1"
            rows={1}
            disabled={isLoading}
          />

          <button
            onClick={handleSendMessage}
            disabled={isLoading || (!prompt.trim() && !file)}
            className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 text-white flex items-center justify-center disabled:opacity-50 disabled:from-gray-600 disabled:to-gray-700 transition-all duration-200 hover:shadow-lg hover:shadow-purple-500/30"
            aria-label="Send message"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M3.105 2.289a.75.75 0 0 0-.826.95l1.414 4.949a.75.75 0 0 0 .95.545l4.573-1.524a.75.75 0 0 0 0-1.454L4.229 4.289a.75.75 0 0 0-1.124-1.999Z" /><path d="M15.25 10.75a.75.75 0 0 0 0-1.5L8.03 6.64a.75.75 0 0 0-.976.976l1.305 4.567a.75.75 0 0 0 .976.976l6.91-2.303Z" /></svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInput;