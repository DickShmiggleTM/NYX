import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useDraggable } from '../hooks/useDraggable';

interface WindowProps {
  id: number;
  children: React.ReactNode;
  title: string;
  initialPosition: { x: number; y: number };
  initialSize: { width: number, height: number };
  zIndex: number;
  onClose: (id: number) => void;
  onFocus: (id: number) => void;
  onPositionChange: (id: number, position: { x: number, y: number }) => void;
  onSizeChange: (id: number, size: { width: number, height: number }) => void;
}

export const Window: React.FC<WindowProps> = ({ id, children, title, initialPosition, initialSize, zIndex, onClose, onFocus, onPositionChange, onSizeChange }) => {
  const { draggableRef, handleMouseDown, position } = useDraggable({
    initialPosition,
    onDragEnd: (pos) => onPositionChange(id, pos),
  });
  
  const [size, setSize] = useState(initialSize);
  const resizeRef = useRef<HTMLDivElement>(null);
  const isResizing = useRef(false);

  useEffect(() => {
    setSize(initialSize);
  }, [initialSize]);

  const handleResizeMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    isResizing.current = true;
    onFocus(id);
  };
  
  const handleResizeMouseMove = useCallback((e: MouseEvent) => {
    if (!isResizing.current) return;
    
    setSize(prevSize => {
        const newWidth = Math.max(300, e.clientX - position.x);
        const newHeight = Math.max(200, e.clientY - position.y);
        return { width: newWidth, height: newHeight };
    });
  }, [position]);

  const handleResizeMouseUp = useCallback(() => {
    if (isResizing.current) {
        isResizing.current = false;
        onSizeChange(id, size);
    }
  }, [id, onSizeChange, size]);

  useEffect(() => {
    window.addEventListener('mousemove', handleResizeMouseMove);
    window.addEventListener('mouseup', handleResizeMouseUp);
    return () => {
        window.removeEventListener('mousemove', handleResizeMouseMove);
        window.removeEventListener('mouseup', handleResizeMouseUp);
    }
  }, [handleResizeMouseMove, handleResizeMouseUp]);


  const handleFocus = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget || (draggableRef.current && draggableRef.current.contains(e.target as Node) && (e.target as HTMLElement).classList.contains('title-bar'))) {
       onFocus(id);
    }
  };

  return (
    <div
      ref={draggableRef}
      className="absolute flex flex-col rounded-lg shadow-lg overflow-hidden backdrop-blur-sm"
      style={{
        transform: `translate(${position.x}px, ${position.y}px)`,
        width: `${size.width}px`,
        height: `${size.height}px`,
        zIndex: zIndex,
        backgroundColor: 'var(--window-bg-color)',
        border: '1px solid var(--border-color)',
        boxShadow: '0 0 20px var(--glow-color-faded)',
      }}
      onMouseDown={handleFocus}
    >
      <div
        className="title-bar flex items-center justify-between h-8 px-2 cursor-move"
        style={{
            backgroundColor: 'var(--title-bar-bg)',
            borderBottom: '1px solid var(--border-color)',
        }}
        onMouseDown={handleMouseDown}
      >
        <span className="text-xs font-bold glow truncate">{title}</span>
        <div className="flex items-center gap-2">
          <button onClick={() => onClose(id)} className="w-4 h-4 rounded-full bg-red-500 hover:bg-red-400"></button>
          <button className="w-4 h-4 rounded-full bg-yellow-500 hover:bg-yellow-400"></button>
          <button className="w-4 h-4 rounded-full bg-green-500 hover:bg-green-400"></button>
        </div>
      </div>
      <div className="flex-grow p-2 overflow-auto relative">
        {children}
        <div 
            ref={resizeRef}
            onMouseDown={handleResizeMouseDown}
            className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize"
            title="Resize Window"
        />
      </div>
    </div>
  );
};