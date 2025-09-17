import React, { useState, useCallback, useLayoutEffect, useEffect } from 'react';
import { MatrixBackground } from './components/MatrixBackground';
import { CyberpunkBackground } from './components/CyberpunkBackground';
import { Dock } from './components/Dock';
import { Window } from './components/Window';
import { Terminal } from './components/Terminal';
import { Settings } from './components/Settings';
import { CodeEditor } from './components/CodeEditor';
import { WebInspector } from './components/WebInspector';
import { Chat } from './components/Chat';
import { FileExplorer } from './components/FileExplorer';
import { TaskScheduler } from './components/TaskScheduler';
import { AnomalyDetector } from './components/AnomalyDetector';
import { ThreatHunter } from './components/ThreatHunter';
import { PhishingAnalyzer } from './components/PhishingAnalyzer';
import { SoarAutomation } from './components/SoarAutomation';
import type { WindowState, Tool, Theme } from './types';
import { OLLAMA_MODELS, TOOL_DEFINITIONS } from './constants';

const initialWindows: WindowState[] = [
  { id: 1, tool: 'TERMINAL', title: 'CyberOps Terminal', isOpen: true, zIndex: 2, position: { x: 50, y: 50 }, size: { width: 800, height: 500 } },
];

const App: React.FC = () => {
  const [windows, setWindows] = useState<WindowState[]>(() => {
    try {
      const savedWindows = localStorage.getItem('cyberops_windows');
      if (savedWindows) {
        const parsedWindows = JSON.parse(savedWindows);
        // Ensure at least one window is open, otherwise it feels broken
        if (Array.isArray(parsedWindows) && parsedWindows.length > 0) {
          const allClosed = parsedWindows.every(w => !w.isOpen);
          if(allClosed) {
             // Make the first window open
             parsedWindows[0].isOpen = true;
          }
          return parsedWindows;
        }
      }
    } catch (error) {
      console.error("Failed to load window state from localStorage", error);
    }
    return initialWindows;
  });

  const [nextId, setNextId] = useState(() => Math.max(0, ...windows.map(w => w.id)) + 1);
  const [activeModel, setActiveModel] = useState<string>(OLLAMA_MODELS[0].value);
  const [theme, setTheme] = useState<Theme>('matrix');

  useLayoutEffect(() => {
    document.documentElement.className = theme === 'cyberpunk' ? 'theme-cyberpunk' : '';
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem('cyberops_windows', JSON.stringify(windows));
    } catch (error) {
      console.error("Failed to save window state to localStorage", error);
    }
  }, [windows]);
  
  const openWindow = useCallback((tool: Tool) => {
    const definition = TOOL_DEFINITIONS.find(d => d.tool === tool);
    const title = definition ? definition.title : 'Window';

    setWindows(prev => {
      const existingWindow = prev.find(w => w.tool === tool);
      if (existingWindow) {
        return prev.map(w => w.tool === tool ? { ...w, isOpen: true, zIndex: Math.max(...prev.map(win => win.zIndex)) + 1 } : w);
      }

      const newWindow: WindowState = {
        id: nextId,
        tool,
        title,
        isOpen: true,
        zIndex: Math.max(0, ...prev.map(win => win.zIndex)) + 1,
        position: { x: Math.random() * 200 + 100, y: Math.random() * 200 + 100 },
        size: { width: 800, height: 550 },
      };
      setNextId(prevId => prevId + 1);
      return [...prev, newWindow];
    });
  }, [nextId]);
  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        if (!e.ctrlKey) return;

        switch (e.key.toLowerCase()) {
            case 't':
                e.preventDefault();
                openWindow('TERMINAL');
                break;
            case 'c':
                e.preventDefault();
                openWindow('CHAT');
                break;
            case 's':
                e.preventDefault();
                openWindow('SETTINGS');
                break;
        }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
}, [openWindow]);

  const closeWindow = (id: number) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, isOpen: false } : w));
  };

  const focusWindow = (id: number) => {
    setWindows(prev => {
      const maxZIndex = Math.max(...prev.map(w => w.zIndex));
      return prev.map(w => w.id === id ? { ...w, zIndex: maxZIndex + 1 } : w);
    });
  };

  const updateWindowPosition = (id: number, position: { x: number, y: number }) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, position } : w));
  };
  
  const updateWindowSize = (id: number, size: { width: number, height: number }) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, size } : w));
  };

  const renderTool = (tool: Tool) => {
    switch (tool) {
      case 'TERMINAL':
        return <Terminal activeModel={activeModel} />;
      case 'SETTINGS':
        return <Settings activeModel={activeModel} setActiveModel={setActiveModel} activeTheme={theme} setActiveTheme={setTheme} />;
      case 'CODE_EDITOR':
        return <CodeEditor activeModel={activeModel} />;
      case 'WEB_INSPECTOR':
        return <WebInspector activeModel={activeModel} />;
      case 'CHAT':
        return <Chat activeModel={activeModel} />;
      case 'FILE_EXPLORER':
        return <FileExplorer />;
      case 'TASK_SCHEDULER':
        return <TaskScheduler />;
      case 'ANOMALY_DETECTOR':
        return <AnomalyDetector activeModel={activeModel} />;
      case 'THREAT_HUNTER':
        return <ThreatHunter activeModel={activeModel} />;
      case 'PHISHING_ANALYZER':
        return <PhishingAnalyzer activeModel={activeModel} />;
      case 'SOAR_AUTOMATION':
        return <SoarAutomation activeModel={activeModel} />;
      default:
        return null;
    }
  };

  return (
    <div className="text-[var(--primary-text-color)] h-screen w-screen overflow-hidden">
      {theme === 'matrix' ? <MatrixBackground theme={theme} /> : <CyberpunkBackground />}
      <div className="relative w-full h-full isolate">
        {windows.filter(w => w.isOpen).map(w => (
          <Window
            key={w.id}
            id={w.id}
            title={w.title}
            initialPosition={w.position}
            initialSize={w.size}
            zIndex={w.zIndex}
            onClose={closeWindow}
            onFocus={focusWindow}
            onPositionChange={updateWindowPosition}
            onSizeChange={updateWindowSize}
          >
            {renderTool(w.tool)}
          </Window>
        ))}
      </div>
      <Dock onOpenWindow={openWindow} />
    </div>
  );
};

export default App;