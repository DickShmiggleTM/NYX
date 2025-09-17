
import React, { useState, useCallback, useRef, useEffect } from 'react';

interface DraggableOptions {
  onDragEnd?: (pos: { x: number; y: number }) => void;
  initialPosition: { x: number; y: number };
}

export const useDraggable = (options: DraggableOptions) => {
  const { onDragEnd, initialPosition } = options;
  const [position, setPosition] = useState(initialPosition);
  const elementRef = useRef<HTMLDivElement>(null);
  const dragInfo = useRef({
    isDragging: false,
    startPos: { x: 0, y: 0 },
    offset: { x: 0, y: 0 },
  });

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (elementRef.current) {
      const rect = elementRef.current.getBoundingClientRect();
      dragInfo.current = {
        isDragging: true,
        startPos: { x: e.clientX, y: e.clientY },
        offset: { x: e.clientX - rect.left, y: e.clientY - rect.top },
      };
    }
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!dragInfo.current.isDragging) return;
    
    // Prevent text selection while dragging
    e.preventDefault();

    const newX = e.clientX - dragInfo.current.offset.x;
    const newY = e.clientY - dragInfo.current.offset.y;
    setPosition({ x: newX, y: newY });
  }, []);
  
  const handleMouseUp = useCallback(() => {
    if (dragInfo.current.isDragging) {
      dragInfo.current.isDragging = false;
      if (onDragEnd) {
        onDragEnd(position);
      }
    }
  }, [onDragEnd, position]);

  useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);
  
  // Update internal position if initialPosition prop changes
  useEffect(() => {
    setPosition(initialPosition);
  }, [initialPosition]);

  return {
    draggableRef: elementRef,
    handleMouseDown,
    position,
  };
};
