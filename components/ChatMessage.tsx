import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ChatMessage as ChatMessageType, MessageRole, Source } from '../types';
import CodeBlock from './CodeBlock';
import MindMap from './MindMap';

interface ChatMessageProps {
  message: ChatMessageType;
  isLoading: boolean;
}

const UserIcon: React.FC = () => (
  <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center font-bold text-white flex-shrink-0">
    Y
  </div>
);

const ModelIcon: React.FC = () => (
  <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-white">
      <path fillRule="evenodd" d="M10 2.5a.75.75 0 0 1 .75.75v.064c.553.033 1.096.124 1.624.269a.75.75 0 0 1 .531 1.053c-.353.645-.818 1.22-1.376 1.722C10.74 7.07 10 8.1 10 9.25V10a.75.75 0 0 1 -1.5 0V9.25c0-1.15-.74-2.18-1.529-2.942-.558-.502-1.023-1.077-1.376-1.722a.75.75 0 0 1 .53-1.053c.529-.145 1.071-.236 1.624-.269V3.25A.75.75 0 0 1 10 2.5ZM5.75 13.25a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5H6.5a.75.75 0 0 1-.75-.75Zm0 3a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5H6.5a.75.75 0 0 1-.75-.75Z" clipRule="evenodd" />
    </svg>
  </div>
);

const LoadingCursor: React.FC = () => (
    <span className="animate-ping-cursor inline-block w-2 h-4 bg-gray-300 ml-1"></span>
);

const VoiceMessagePlayer: React.FC<{ content: string }> = ({ content }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const handleToggleSpeech = () => {
    if (!('speechSynthesis' in window)) {
        alert("Sorry, your browser doesn't support text-to-speech.");
        return;
    }
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(content);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  const handleDownload = async () => {
    if (!('speechSynthesis' in window) || !('mediaDevices' in navigator) || !('MediaRecorder' in window)) {
      setDownloadError("Your browser doesn't support the required APIs for audio download.");
      return;
    }

    setIsDownloading(true);
    setDownloadError(null);

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
    } catch (err) {
      console.error("Error getting display media:", err);
      setDownloadError("Permission to share audio was denied.");
      setIsDownloading(false);
      return;
    }

    const [audioTrack] = stream.getAudioTracks();
    if (!audioTrack) {
      setDownloadError("No audio track found. Please ensure you share tab audio.");
      stream.getTracks().forEach(track => track.stop());
      setIsDownloading(false);
      return;
    }

    const audioStream = new MediaStream([audioTrack]);
    const recorder = new MediaRecorder(audioStream, { mimeType: 'audio/webm' });
    const chunks: Blob[] = [];

    recorder.ondataavailable = e => chunks.push(e.data);
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'audio/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'voice.webm';
      a.click();
      URL.revokeObjectURL(url);
      stream.getTracks().forEach(track => track.stop());
      setIsDownloading(false);
    };

    recorder.start();

    const utterance = new SpeechSynthesisUtterance(content);
    utterance.onend = () => {
      setTimeout(() => {
        if (recorder.state === 'recording') recorder.stop();
      }, 500);
    };
    utterance.onerror = (e) => {
        console.error("Speech synthesis error:", e);
        setDownloadError("An error occurred during speech synthesis.");
        if (recorder.state === 'recording') recorder.stop();
        stream.getTracks().forEach(track => track.stop());
        setIsDownloading(false);
    };
    window.speechSynthesis.speak(utterance);
  };


  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  return (
    <div className="flex flex-col gap-3 py-1">
        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleSpeech}
            className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-600 text-white hover:bg-blue-500 transition-colors flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-blue-500"
            aria-label={isSpeaking ? 'Stop speaking' : 'Play voice message'}
          >
            {isSpeaking ? (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M5.25 3A2.25 2.25 0 0 0 3 5.25v9.5A2.25 2.25 0 0 0 5.25 17h9.5A2.25 2.25 0 0 0 17 14.75v-9.5A2.25 2.25 0 0 0 14.75 3h-9.5Z" /></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M6.3 2.84A1.5 1.5 0 0 0 4 4.11v11.78a1.5 1.5 0 0 0 2.3 1.27l9.344-5.89a1.5 1.5 0 0 0 0-2.54L6.3 2.84Z" /></svg>
            )}
          </button>
           <button
            onClick={handleDownload}
            disabled={isDownloading}
            title="Starts a screen recording to capture and download audio. You only need to share tab audio."
            className="flex-shrink-0 w-10 h-10 rounded-full bg-gray-700 text-white hover:bg-gray-600 transition-colors flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-blue-500 disabled:opacity-50"
            aria-label="Download voice message"
          >
            {isDownloading ? (
                 <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
            ) : (
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>
            )}
          </button>
          <p className="text-gray-200">{content}</p>
        </div>
        {downloadError && <p className="text-xs text-red-400 ml-1">{downloadError}</p>}
    </div>
  );
};

const Sources: React.FC<{ sources: Source[] }> = ({ sources }) => {
  return (
    <div className="mt-4 pt-4 border-t border-gray-700/50">
      <h3 className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">Sources</h3>
      <ol className="list-decimal list-inside space-y-1.5 text-sm">
        {sources.map((source, index) => (
          <li key={index} className="truncate">
            <a
              href={source.uri}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 hover:underline inline-block align-middle"
              title={source.title}
            >
              <span className="truncate">{source.title || source.uri}</span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
};

const MessageContent: React.FC<ChatMessageProps> = ({ message, isLoading }) => {
  const isUser = message.role === MessageRole.USER;
  
  const isGeneratingPlaceholder = isLoading && (
    message.content.startsWith('Generating image for:') ||
    message.content.startsWith('Performing deep research on:') ||
    message.content.startsWith('Generating mind map for:') ||
    message.content.startsWith('Generating QR code for:')
  );
  
  if (message.mindMapData) {
    return (
       <div className="p-4">
          <p className="mb-4">{message.content}</p>
          <MindMap data={message.mindMapData} />
       </div>
    );
  }

  if (message.qrCodeUrl) {
    return (
      <div className="p-4 flex flex-col items-center gap-3">
         <div className="bg-white p-2 rounded-lg">
            <img
              src={message.qrCodeUrl}
              alt={`QR Code for ${message.content}`}
              className="w-40 h-40"
            />
         </div>
        <p className="text-sm text-gray-300 break-all">{message.content}</p>
      </div>
    );
  }

  if (message.imageUrl) {
    const isUserUpload = message.role === MessageRole.USER;
    const contentToShow = message.content && !message.content.startsWith('Generating image for:');

    return (
      <div className={isUserUpload ? 'p-2' : ''}>
        <img 
          src={message.imageUrl} 
          alt={message.content || 'Generated image'} 
          className={`rounded-xl w-full h-auto max-w-xs ${isUserUpload ? '' : 'm-2'}`}
        />
        {contentToShow && (
           <p className={`text-sm ${isUserUpload ? 'text-gray-200' : 'text-gray-400'} italic mt-2 px-2`}>
             {message.content}
           </p>
        )}
      </div>
    );
  }
  
  if (message.isVoice) {
    return (
      <div className="px-3 py-2">
         <VoiceMessagePlayer content={message.content} />
      </div>
    );
  }
  
  if (isGeneratingPlaceholder) {
    return <p className="px-5 py-3">{message.content}{<LoadingCursor />}</p>;
  }

  return (
    <div className="px-5 py-3">
      <div className="prose prose-invert prose-sm md:prose-base prose-pre:bg-transparent prose-pre:p-0 prose-pre:m-0">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            pre: CodeBlock,
          }}
        >
          {message.content}
        </ReactMarkdown>
        {isLoading && message.content === '' && <div className="w-3 h-5 bg-gray-300 animate-pulse rounded-sm" />}
        {isLoading && message.content !== '' && <LoadingCursor />}
      </div>
      {message.sources && message.sources.length > 0 && <Sources sources={message.sources} />}
    </div>
  );
};


const ChatMessage: React.FC<ChatMessageProps> = ({ message, isLoading }) => {
  const isUser = message.role === MessageRole.USER;
  const isError = message.role === MessageRole.ERROR;

  const containerClasses = `flex items-start gap-4 ${isUser ? 'justify-end' : ''}`;
  const messageBubbleClasses = `max-w-xl lg:max-w-2xl xl:max-w-3xl rounded-2xl ${
    isUser
      ? 'bg-purple-600 text-white rounded-br-lg'
      : isError
      ? 'bg-red-500/20 border border-red-500/50 text-red-300 rounded-bl-lg'
      : 'bg-gray-800 text-gray-200 rounded-bl-lg'
  } ${ (message.imageUrl && message.role === MessageRole.USER) ? 'p-0' : ''}`;

  return (
    <div className={containerClasses}>
      {!isUser && <ModelIcon />}
      <div className={messageBubbleClasses}>
        <MessageContent message={message} isLoading={isLoading} />
      </div>
      {isUser && <UserIcon />}
    </div>
  );
};

export default ChatMessage;