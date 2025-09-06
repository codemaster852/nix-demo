import React from 'react';

interface HeaderProps {
  onClearChat: () => void;
  onOpenSettings: () => void;
  isHeaderVisible: boolean;
  onToggleVisibility: () => void;
}

const Header: React.FC<HeaderProps> = ({ onClearChat, onOpenSettings, isHeaderVisible, onToggleVisibility }) => {
  return (
    <header className={`bg-gray-900/80 backdrop-blur-sm border-b border-gray-700/50 p-4 sticky top-0 z-10 transform transition-transform duration-300 ease-in-out ${isHeaderVisible ? 'translate-y-0' : '-translate-y-full'}`}>
      <div className="container mx-auto flex items-center justify-between relative">
        <div className="absolute left-0">
             <button
                onClick={onToggleVisibility}
                className="p-2 text-gray-400 hover:text-white transition-colors duration-200"
                aria-label="Toggle header visibility"
            >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 15.75 7.5-7.5 7.5 7.5" />
                </svg>
            </button>
        </div>
        <h1 className="text-xl md:text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 absolute left-1/2 -translate-x-1/2">
          Nix 1
        </h1>
        <div className="flex items-center gap-2 ml-auto">
           <button
            onClick={onOpenSettings}
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors duration-200"
            aria-label="Open settings"
           >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-1.007 1.113-1.113l.448-.112c.54-.135 1.096-.135 1.636 0l.448.112c.553.106 1.023.571 1.113 1.113l.068.418c.46.223.904.495 1.32.811l.346.246c.477.339.811.83.924 1.382l.044.212c.077.37.077.754 0 1.124l-.044.212c-.113.552-.447 1.043-.924 1.382l-.346.246a4.952 4.952 0 0 1-1.32.811l-.068.418c-.09.542-.56 1.007-1.113 1.113l-.448.112c-.54.135-1.096-.135-1.636 0l-.448-.112a1.252 1.252 0 0 1-1.113-1.113l-.068-.418a4.952 4.952 0 0 1-1.32-.811l-.346-.246a1.252 1.252 0 0 1-.924-1.382l-.044-.212c-.077-.37-.077-.754 0-1.124l.044.212c.113-.552.447-1.043.924-1.382l.346-.246c.416-.316.86-.588 1.32-.811l.068-.418ZM12 8.25a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Z" />
            </svg>
             <span className="hidden md:inline">Settings</span>
           </button>
          <button
            onClick={onClearChat}
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors duration-200"
            aria-label="Clear conversation"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
            </svg>
            <span className="hidden md:inline">Clear</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;