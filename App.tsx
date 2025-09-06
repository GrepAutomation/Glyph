
import React, { useState, useCallback } from 'react';
import { BrandKit, BrandBrief, LogoStudy, Asset, ChatMessage, LockToken } from './types';
import Header from './components/Header';
import BriefForm from './components/BriefForm';
import StudiesBoard from './components/StudiesBoard';
import BrandKitDisplay from './components/BrandKitDisplay';
import SharePage from './components/SharePage';
import Loader from './components/Loader';

type AppState = 'idle' | 'loading' | 'studies' | 'kit' | 'share';
type LoadingStep = 'style_tile' | 'studies' | 'logo' | 'avatars' | 'banners' | 'illustrations' | 'finalizing';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('idle');
  const [loadingStep, setLoadingStep] = useState<LoadingStep | null>(null);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingMessage, setLoadingMessage] = useState<string | undefined>(undefined);
  const [isRefining, setIsRefining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [projectId, setProjectId] = useState<string | null>(null);
  const [studies, setStudies] = useState<LogoStudy[]>([]);
  const [brandKitHistory, setBrandKitHistory] = useState<BrandKit[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [lockedTokens, setLockedTokens] = useState<LockToken[]>([]);

  const brandKit = brandKitHistory[historyIndex] ?? null;

  const handleBriefSubmit = useCallback(async (brief: BrandBrief) => {
    setAppState('loading');
    setLoadingStep('studies');
    setLoadingProgress(0);
    setError(null);
    setChatHistory([]);
    setLockedTokens([]);
    setBrandKitHistory([]);
    setHistoryIndex(-1);
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(brief),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate studies.');
      }

      const { projectId: newProjectId, studies: newStudies } = await response.json();
      setProjectId(newProjectId);
      setStudies(newStudies);
      setAppState('studies');

    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to generate initial studies. ${message}`);
      setAppState('idle');
      console.error(err);
    } finally {
      setLoadingStep(null);
      setLoadingProgress(0);
    }
  }, []);

  const handleStudiesPromotion = useCallback(async (selectedPresets: string[]) => {
    if (!projectId) return;

    setAppState('loading');
    setError(null);
    
    const runWithDelay = (fn: () => void, delay: number) => new Promise(res => setTimeout(() => { fn(); res(null); }, delay));

    try {
      setLoadingStep('logo');
      await runWithDelay(() => {
        setLoadingProgress(15);
        setLoadingMessage(`Finalizing ${selectedPresets.length} logo concept(s)...`);
      }, 500);
      
      setLoadingStep('avatars');
      await runWithDelay(() => {
        setLoadingProgress(30);
        setLoadingMessage('Designing profile avatars (1/2)...');
      }, 700);
      await runWithDelay(() => { setLoadingProgress(45); setLoadingMessage('Designing profile avatars (2/2)...'); }, 700);

      setLoadingStep('banners');
      await runWithDelay(() => { setLoadingProgress(60); setLoadingMessage('Crafting X/Twitter banner...'); }, 700);
      await runWithDelay(() => { setLoadingProgress(75); setLoadingMessage('Crafting LinkedIn banner...'); }, 700);

      const response = await fetch('/api/studies/promote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, selectedPresets }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate the brand kit.');
      }
      
      setLoadingStep('illustrations');
      await runWithDelay(() => { setLoadingProgress(90); setLoadingMessage('Producing on-brand illustrations...'); }, 700);

      setLoadingStep('finalizing');
      await runWithDelay(() => { setLoadingProgress(100); setLoadingMessage('Kit complete!'); }, 500);
      
      const { brandSpec } = await response.json();
      setBrandKitHistory([brandSpec]);
      setHistoryIndex(0);
      setChatHistory([{ role: 'model', content: "Here is your brand kit! How can I refine it for you?" }]);
      setAppState('kit');

    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to generate the brand kit. ${message}`);
      setAppState('studies'); // Go back to studies page on failure
      console.error(err);
    } finally {
      setLoadingStep(null);
      setLoadingProgress(0);
      setLoadingMessage(undefined);
    }
  }, [projectId]);

  const handleRefine = useCallback(async (message: string) => {
    if (!brandKit || !projectId) return;
    
    setIsRefining(true);
    setChatHistory(prev => [...prev, { role: 'user', content: message }]);

    try {
       const response = await fetch('/api/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, message, lockedTokens }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to refine the brand kit.');
      }
      
      const { brandSpec } = await response.json();
      
      const newHistory = brandKitHistory.slice(0, historyIndex + 1);
      newHistory.push(brandSpec);
      setBrandKitHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      
      setChatHistory(prev => [...prev, { role: 'model', content: "Here are the updates based on your feedback." }]);

    } catch (err) {
       const message = err instanceof Error ? err.message : 'An unknown error occurred.';
       setChatHistory(prev => [...prev, { role: 'model', content: `Sorry, I couldn't process that refinement. ${message}` }]);
       console.error(err);
    } finally {
      setIsRefining(false);
    }
  }, [brandKit, projectId, lockedTokens, brandKitHistory, historyIndex]);

  const handleLockToggle = (token: LockToken) => {
    setLockedTokens(prev => 
        prev.includes(token) 
        ? prev.filter(t => t !== token)
        : [...prev, token]
    );
  };
  
  const handleStartOver = () => {
    setAppState('idle');
    setProjectId(null);
    setStudies([]);
    setBrandKitHistory([]);
    setHistoryIndex(-1);
    setError(null);
    setChatHistory([]);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(prev => prev - 1);
    }
  };

  const handleRedo = () => {
    if (historyIndex < brandKitHistory.length - 1) {
      setHistoryIndex(prev => prev + 1);
    }
  };

  const handleGoToShare = () => setAppState('share');
  const handleGoToKit = () => setAppState('kit');

  const renderContent = () => {
    const canUndo = historyIndex > 0;
    const canRedo = historyIndex < brandKitHistory.length - 1;

    switch (appState) {
      case 'loading':
        return <Loader step={loadingStep} progress={loadingProgress} message={loadingMessage} />;
      case 'studies':
        return <StudiesBoard studies={studies} onPromote={handleStudiesPromotion} />;
      case 'kit':
        return brandKit && <BrandKitDisplay 
          brandKit={brandKit} 
          onStartOver={handleStartOver} 
          onGoToShare={handleGoToShare}
          chatHistory={chatHistory}
          lockedTokens={lockedTokens}
          isRefining={isRefining}
          onRefine={handleRefine}
          onLockToggle={handleLockToggle}
          onUndo={handleUndo}
          onRedo={handleRedo}
          canUndo={canUndo}
          canRedo={canRedo}
        />;
      case 'share':
        return brandKit && <SharePage brandKit={brandKit} onGoToKit={handleGoToKit} />;
      case 'idle':
      default:
        return <BriefForm onSubmit={handleBriefSubmit} error={error} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8 flex items-center justify-center">
        {renderContent()}
      </main>
      <footer className="text-center py-4 text-xs text-gray-500">
        Generated with Gemini AI Models
      </footer>
    </div>
  );
};

export default App;
