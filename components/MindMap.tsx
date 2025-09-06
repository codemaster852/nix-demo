import React from 'react';
import { MindMapNode as MindMapNodeType } from '../types';

interface NodeProps {
  node: MindMapNodeType;
}

const Node: React.FC<NodeProps> = ({ node }) => {
  const hasChildren = node.children && node.children.length > 0;

  return (
    <li className="relative flex">
      {/* Connector Line (from parent) */}
      <div className="absolute left-0 top-0 w-5 h-full">
        <span className="absolute left-0 top-1/2 w-full h-px bg-gray-600"></span>
        <span className="absolute left-0 top-0 w-px h-full bg-gray-600"></span>
      </div>
      
      <div className="pl-8 flex flex-col w-full">
        <div className="relative flex items-center">
            {/* Dot on the line */}
           <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-gray-800 border-2 border-blue-400 rounded-full z-10"></span>
            <span className="py-1 px-3 rounded-md bg-gray-700/50 border border-gray-600/80 text-gray-200 text-sm whitespace-nowrap">
                {node.label}
            </span>
        </div>

        {hasChildren && (
          <ul className="pt-2 pl-4 border-l border-gray-600">
            {node.children?.map((child, index) => (
              <Node key={index} node={child} />
            ))}
          </ul>
        )}
      </div>
    </li>
  );
};


interface MindMapProps {
  data: MindMapNodeType;
}

const MindMap: React.FC<MindMapProps> = ({ data }) => {
  return (
    <div className="font-sans">
      <ul className="space-y-2">
        {/* Root Node */}
        <li className="flex items-center">
             <span className="py-2 px-4 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold shadow-lg">
                {data.label}
             </span>
        </li>
        
        {/* Children of Root */}
        {data.children && data.children.length > 0 && (
            <li className="pt-2 pl-6">
                 <ul className="space-y-2 border-l border-gray-600">
                    {data.children.map((child, index) => (
                        <Node key={index} node={child} />
                    ))}
                 </ul>
            </li>
        )}
      </ul>
    </div>
  );
};

export default MindMap;