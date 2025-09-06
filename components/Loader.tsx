
import React from 'react';

type LoadingStep = 'style_tile' | 'studies' | 'logo' | 'avatars' | 'banners' | 'illustrations' | 'finalizing';

interface LoaderProps {
  step: LoadingStep | null;
  progress: number;
  message?: string;
}

const stepMessages: Record<LoadingStep, string> = {
  style_tile: "Generating foundational style tile...",
  studies: "Creating initial logo studies...",
  logo: "Finalizing high-resolution logos...",
  avatars: "Designing profile avatars...",
  banners: "Crafting social media banners...",
  illustrations: "Producing on-brand illustrations...",
  finalizing: "Putting the final touches on your kit...",
};

const Loader: React.FC<LoaderProps> = ({ step, progress, message }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 bg-gray-800 rounded-lg shadow-2xl w-full max-w-md">
      <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-brand-primary mb-6"></div>
      <h2 className="text-2xl font-semibold text-white mb-2">Building Your Brand...</h2>
      <p className="text-gray-400">{step ? stepMessages[step] : "Initializing..."}</p>
      {message && <p className="text-sm text-gray-500 mt-2">{message}</p>}
      <div className="w-full bg-gray-700 rounded-full h-2.5 mt-6">
        <div 
            className="bg-brand-primary h-2.5 rounded-full transition-all duration-500 ease-out" 
            style={{width: `${progress}%`}}>
        </div>
      </div>
    </div>
  );
};

export default Loader;