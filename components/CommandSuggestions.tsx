import React from 'react';

export interface Command {
  name: string;
  description: string;
  placeholder: string;
  icon: JSX.Element;
}

interface CommandSuggestionsProps {
  commands: Command[];
  onSelect: (command: string) => void;
}

const CommandSuggestions: React.FC<CommandSuggestionsProps> = ({ commands, onSelect }) => {
  return (
    <div className="absolute bottom-full mb-2 w-full bg-gray-800/90 backdrop-blur-sm rounded-xl border border-gray-700 shadow-lg p-2 animate-fade-in-up">
      <p className="text-xs text-gray-400 px-2 pb-2 font-semibold">COMMANDS</p>
      <ul>
        {commands.map((command) => (
          <li key={command.name}>
            <button
              onClick={() => onSelect(command.name)}
              className="w-full text-left flex items-start gap-3 p-2 rounded-lg hover:bg-gray-700/70 transition-colors"
              aria-label={`Select command: ${command.name}`}
            >
              <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-gray-700 rounded-lg text-gray-300">
                {command.icon}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-100">{command.name} <span className="text-gray-400 font-normal">{command.placeholder}</span></p>
                <p className="text-xs text-gray-400">{command.description}</p>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CommandSuggestions;