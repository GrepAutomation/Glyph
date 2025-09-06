
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="py-4 px-4 sm:px-6 lg:px-8 border-b border-gray-700">
      <div className="container mx-auto flex justify-between items-center">
        <h1 className="text-2xl font-bold tracking-tighter text-white">
          GLYPH
          <span className="text-brand-primary text-3xl">.</span>
        </h1>
        <p className="text-sm text-gray-400">AI Visual Engine</p>
      </div>
    </header>
  );
};

export default Header;
