import React from 'react';

interface CodePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  code: string;
}

const CodePreviewModal: React.FC<CodePreviewModalProps> = ({ isOpen, onClose, code }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="code-preview-title"
    >
      <div
        className="bg-gray-800 rounded-lg shadow-xl w-full max-w-4xl h-[80vh] flex flex-col"
        onClick={(e) => e.stopPropagation()} // Prevent closing modal when clicking inside
      >
        <header className="flex items-center justify-between p-4 border-b border-gray-700 flex-shrink-0">
          <h2 id="code-preview-title" className="text-lg font-semibold text-gray-200">Live Preview</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
            aria-label="Close preview"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>
        <div className="flex-1 p-2 bg-white overflow-auto">
          <iframe
            srcDoc={code}
            title="Code Preview"
            className="w-full h-full border-0"
            sandbox="allow-scripts" // Security measure to isolate the content
          />
        </div>
      </div>
    </div>
  );
};

export default CodePreviewModal;