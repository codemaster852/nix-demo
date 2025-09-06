

import React from 'react';

interface WelcomeScreenProps {
  onSendMessage: (message: string, file: File | null) => void;
}

const ExamplePrompts: React.FC<{onSendMessage: (message: string, file: File | null) => void;}> = ({onSendMessage}) => {
    const prompts = [
        "Explain quantum computing in simple terms",
        "Write a python script to sort a list of numbers",
        "What are some tips for learning a new language?",
        "Create a short story about a robot who discovers music"
    ];

    return (
        <div className="mt-12">
            <h2 className="text-center text-lg text-gray-400 mb-4">Or try one of these examples:</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-3xl mx-auto">
                {prompts.map((prompt) => (
                    <button
                        key={prompt}
                        onClick={() => onSendMessage(prompt, null)}
                        className="bg-gray-800/50 border border-gray-700/60 p-4 rounded-lg text-left hover:bg-gray-700/70 transition-colors duration-200"
                    >
                        <p className="text-gray-200">{prompt}</p>
                    </button>
                ))}
            </div>
        </div>
    );
};


const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onSendMessage }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-4">
      <div className="max-w-2xl">
        <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 mb-4">
          Welcome to Nix 1
        </h1>
        <p className="text-lg text-gray-300 mb-8">
          Your creative and helpful AI assistant. How can I help you today?
        </p>
      </div>
       <ExamplePrompts onSendMessage={onSendMessage} />
    </div>
  );
};

export default WelcomeScreen;