
import React, { useState } from 'react';
import { LogoStudy } from '../types';

interface StudyCardProps {
  study: LogoStudy;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

const StudyCard: React.FC<StudyCardProps> = ({ study, isSelected, onSelect }) => {
  return (
    <div
      onClick={() => onSelect(study.presetId)}
      className={`bg-gray-800 rounded-lg overflow-hidden cursor-pointer transition-all duration-300 shadow-lg hover:shadow-2xl hover:-translate-y-1 ${isSelected ? 'ring-4 ring-brand-primary' : 'ring-2 ring-gray-700 hover:ring-brand-secondary'}`}
    >
      <div className="p-4 border-b border-gray-700">
        <h3 className="font-semibold text-white">{study.presetName}</h3>
      </div>
      <div className="grid grid-cols-2 gap-4 p-4">
        <div className="flex flex-col items-center">
          <img src={study.wordmarkUrl} alt={`${study.presetName} Wordmark`} className="w-full h-auto object-contain rounded-md bg-gray-700 aspect-video" />
          <p className="text-xs text-gray-400 mt-2">Wordmark</p>
        </div>
        <div className="flex flex-col items-center">
          <img src={study.monogramUrl} alt={`${study.presetName} Monogram`} className="w-full h-auto object-contain rounded-md bg-gray-700 aspect-square" />
          <p className="text-xs text-gray-400 mt-2">Monogram</p>
        </div>
      </div>
    </div>
  );
};

interface StudiesBoardProps {
  studies: LogoStudy[];
  onPromote: (selectedPresets: string[]) => void;
}

const StudiesBoard: React.FC<StudiesBoardProps> = ({ studies, onPromote }) => {
  const [selected, setSelected] = useState<string[]>([]);
  const maxSelection = 2;

  const handleSelect = (id: string) => {
    setSelected(prev => {
      if (prev.includes(id)) {
        return prev.filter(item => item !== id);
      }
      if (prev.length < maxSelection) {
        return [...prev, id];
      }
      return prev;
    });
  };

  const canPromote = selected.length > 0;

  return (
    <div className="w-full max-w-5xl text-center">
      <h2 className="text-3xl font-bold">Choose Your Direction</h2>
      <p className="text-gray-400 mt-2 mb-8">Select up to {maxSelection} concepts to develop into a full brand kit.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {studies.map(study => (
          <StudyCard 
            key={study.presetId}
            study={study}
            isSelected={selected.includes(study.presetId)}
            onSelect={handleSelect}
          />
        ))}
      </div>
      
      <button 
        onClick={() => onPromote(selected)} 
        disabled={!canPromote}
        className="inline-flex items-center justify-center py-3 px-8 border border-transparent shadow-sm text-base font-medium rounded-md text-white bg-brand-primary hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-brand-primary transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
      >
        Promote {selected.length} to Final
      </button>
    </div>
  );
};

export default StudiesBoard;
