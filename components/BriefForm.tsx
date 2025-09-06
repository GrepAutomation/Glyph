
import React, { useState } from 'react';
import { BrandBrief } from '../types';

interface BriefFormProps {
  onSubmit: (brief: BrandBrief) => void;
  error: string | null;
}

const BriefForm: React.FC<BriefFormProps> = ({ onSubmit, error }) => {
  const [name, setName] = useState('');
  const [niche, setNiche] = useState('');
  const [adjectives, setAdjectives] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !niche || !adjectives) {
      alert('Please fill in all fields.');
      return;
    }
    onSubmit({
      name,
      niche,
      adjectives: adjectives.split(',').map(s => s.trim()).filter(Boolean),
      channels: ['X', 'LinkedIn'], // default
    });
  };

  const fillSampleBrief = () => {
    setName('Cipher Letter');
    setNiche('A dark academic cryptography newsletter');
    setAdjectives('Mysterious, intelligent, vintage');
  };

  return (
    <div className="w-full max-w-lg bg-gray-800 p-8 rounded-lg shadow-2xl">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold">Create Your Brand</h2>
        <p className="text-gray-400 mt-2">Describe your vision. Our AI will bring it to life.</p>
      </div>
      
      {error && (
        <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-md mb-4" role="alert">
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-300">Brand Name</label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-brand-primary focus:border-brand-primary"
            placeholder="e.g., Quantum Leap"
            required
          />
        </div>
        <div>
          <label htmlFor="niche" className="block text-sm font-medium text-gray-300">Niche / Description</label>
          <input
            type="text"
            id="niche"
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-brand-primary focus:border-brand-primary"
            placeholder="e.g., A retro-futuristic synthwave podcast"
            required
          />
        </div>
        <div>
          <label htmlFor="adjectives" className="block text-sm font-medium text-gray-300">Key Adjectives (comma-separated)</label>
          <input
            type="text"
            id="adjectives"
            value={adjectives}
            onChange={(e) => setAdjectives(e.target.value)}
            className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-brand-primary focus:border-brand-primary"
            placeholder="e.g., Bold, nostalgic, vibrant"
            required
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-4 pt-2">
          <button type="button" onClick={fillSampleBrief} className="w-full inline-flex justify-center py-3 px-4 border border-gray-600 shadow-sm text-sm font-medium rounded-md text-white bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-brand-primary transition-colors">
            Try a Sample Brief
          </button>
          <button type="submit" className="w-full inline-flex justify-center py-3 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-brand-primary hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-brand-primary transition-colors">
            Generate Brand
          </button>
        </div>
      </form>
    </div>
  );
};

export default BriefForm;
