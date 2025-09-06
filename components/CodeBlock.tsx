import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import CodePreviewModal from './CodePreviewModal';

// react-markdown passes a `code` element as the child of `pre`.
// We need to extract the props from that `code` element.
const CodeBlock = ({ children }: { children: React.ReactNode }) => {
  const [isCopied, setIsCopied] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  
  if (!React.isValidElement(children)) {
    return <pre>{children}</pre>;
  }
  
  const codeProps = children.props as { children?: React.ReactNode; className?: string };
  
  // Preserve the original code string with all whitespace for accurate copying.
  // Trim trailing newline to prevent an extra line number from appearing.
  const codeString = String(codeProps.children ?? '').trimEnd();
  
  const className = codeProps.className || '';
  const match = /language-(\w+)/.exec(className);
  const language = match ? match[1] : 'shell';
  const isHtml = language === 'html';

  const handleCopy = () => {
    if (!codeString) return;
    navigator.clipboard.writeText(codeString).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }, (err) => {
      console.error('Failed to copy code: ', err);
    });
  };

  return (
    <>
      <div className="code-block relative my-4 rounded-lg bg-gray-900/70 text-sm font-mono border border-gray-700/50 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-1.5 bg-gray-800/60 rounded-t-lg border-b border-gray-700/50">
          <span className="text-xs font-sans text-gray-400 capitalize">{language}</span>
          <div className="flex items-center gap-4">
            {isHtml && (
               <button
                onClick={() => setIsPreviewOpen(true)}
                className="flex items-center gap-1.5 text-xs font-sans text-gray-400 hover:text-white transition-colors"
                aria-label="Preview code"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.432 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                </svg>
                Preview
              </button>
            )}
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 text-xs font-sans text-gray-400 hover:text-white transition-colors disabled:opacity-50"
              aria-label="Copy code to clipboard"
              disabled={isCopied}
            >
              {isCopied ? (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-green-400">
                    <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.052-.143Z" clipRule="evenodd" />
                  </svg>
                  Copied!
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a2.25 2.25 0 0 1-2.25 2.25h-1.5a2.25 2.25 0 0 1-2.25-2.25V5.25A2.25 2.25 0 0 1 9 3m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184" />
                  </svg>
                  Copy
                </>
              )}
            </button>
          </div>
        </div>
        <SyntaxHighlighter
          language={language}
          style={vscDarkPlus}
          showLineNumbers
          PreTag="div"
          customStyle={{
            margin: 0,
            padding: '1rem',
            backgroundColor: 'transparent',
            fontSize: 'inherit',
            fontFamily: 'inherit',
          }}
          lineNumberStyle={{
            minWidth: '2.25em',
            paddingRight: '1em',
            textAlign: 'right',
            color: '#a0aec0', // gray-400
            userSelect: 'none',
          }}
        >
          {codeString}
        </SyntaxHighlighter>
      </div>
      {isHtml && (
        <CodePreviewModal
            isOpen={isPreviewOpen}
            onClose={() => setIsPreviewOpen(false)}
            code={codeString}
        />
      )}
    </>
  );
};

export default CodeBlock;