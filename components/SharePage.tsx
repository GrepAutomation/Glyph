import React, { useState, useEffect } from 'react';
import { BrandKit, Asset, AssetKind } from '../types';
import { exportBrandKitZip } from '../services/zipService';

// Re-using display components from BrandKitDisplay.tsx for consistency.
// In a larger app, these would be in their own files.

const AssetCard: React.FC<{ asset: Asset }> = ({ asset }) => (
  <div className="bg-gray-800 p-4 rounded-lg shadow-lg flex flex-col justify-between">
    <div>
        <div className="aspect-w-16 aspect-h-9 mb-3 bg-gray-700 rounded-md overflow-hidden">
            <img src={asset.url} alt={asset.kind} className="object-contain w-full h-full" />
        </div>
        <h4 className="font-semibold text-white capitalize">{asset.name || asset.kind}</h4>
        <p className="text-sm text-gray-400">{asset.width} x {asset.height}</p>
    </div>
  </div>
);

const ColorPalette: React.FC<{ palette: BrandKit['palette'] }> = ({ palette }) => (
  <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
    <h3 className="text-xl font-bold mb-4">Color Palette</h3>
    <div className="space-y-4">
      <div>
        <h4 className="font-semibold mb-2 text-gray-300">Primary</h4>
        <div className="flex flex-wrap gap-2">
          {palette.primary.map(color => (
            <div key={color} className="flex-1 min-w-[60px] text-center">
              <div className="w-full h-16 rounded" style={{ backgroundColor: color }}></div>
              <p className="text-xs mt-1 text-gray-400">{color}</p>
            </div>
          ))}
        </div>
      </div>
      <div>
        <h4 className="font-semibold mb-2 text-gray-300">Secondary</h4>
        <div className="flex flex-wrap gap-2">
          {palette.secondary.map(color => (
            <div key={color} className="flex-1 min-w-[60px] text-center">
              <div className="w-full h-16 rounded" style={{ backgroundColor: color }}></div>
              <p className="text-xs mt-1 text-gray-400">{color}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const TypographyGuide: React.FC<{ typography: BrandKit['typography'] }> = ({ typography }) => (
  <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
    <h3 className="text-xl font-bold mb-4">Typography</h3>
    <div className="space-y-4">
      <div>
        <p className="text-sm text-gray-400">Heading</p>
        <p className="text-3xl font-bold" style={{ fontFamily: typography.heading }}>{typography.heading}</p>
      </div>
      <div>
        <p className="text-sm text-gray-400">Body</p>
        <p className="text-lg" style={{ fontFamily: typography.body }}>{typography.body}</p>
      </div>
    </div>
  </div>
);

const AssetSection: React.FC<{ title: string; assets: Asset[] }> = ({ title, assets }) => (
  <div>
    <h3 className="text-2xl font-bold mb-4 capitalize">{title}</h3>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {assets.map((asset, index) => <AssetCard key={`${asset.kind}-${index}`} asset={asset} />)}
    </div>
  </div>
);

interface SharePageProps {
  brandKit: BrandKit;
  onGoToKit: () => void;
}

const SharePage: React.FC<SharePageProps> = ({ brandKit, onGoToKit }) => {
  const [isExporting, setIsExporting] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // In a real app with routing, you'd get this from the URL.
    setShareUrl(window.location.href);
  }, []);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportBrandKitZip(brandKit);
    } catch (error) {
      console.error("Export failed", error);
      alert("Failed to export brand kit. See console for details.");
    } finally {
      setIsExporting(false);
    }
  };
  
  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    });
  }

  const getAssetsByKind = (kind: AssetKind) => brandKit.assets.filter(a => a.kind === kind);

  return (
    <div className="w-full max-w-7xl">
      <div className="bg-gray-800 p-4 rounded-lg shadow-lg mb-8 flex justify-between items-center flex-wrap gap-4">
        <h2 className="text-2xl font-bold">Brand Kit: <span className="text-brand-primary">{brandKit.name}</span></h2>
        <div className="flex items-center gap-2">
          <input type="text" readOnly value={shareUrl} className="bg-gray-700 border-gray-600 rounded-md py-2 px-3 text-sm text-gray-300 w-48 sm:w-auto" />
          <button onClick={handleCopyLink} className="py-2 px-4 border border-gray-600 rounded-md text-sm hover:bg-gray-700 transition-colors w-24">{copied ? 'Copied!' : 'Copy Link'}</button>
          <button onClick={onGoToKit} className="py-2 px-4 border border-gray-600 rounded-md text-sm hover:bg-gray-700 transition-colors">Back to Editor</button>
          <button onClick={handleExport} disabled={isExporting} className="py-2 px-4 bg-brand-primary rounded-md text-sm hover:bg-indigo-700 transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed">
            {isExporting ? 'Downloading...' : 'Download Kit'}
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-10">
          <AssetSection title="Logos" assets={getAssetsByKind('logo')} />
          <AssetSection title="Avatars" assets={getAssetsByKind('avatar')} />
          <AssetSection title="Banners" assets={getAssetsByKind('banner')} />
          <AssetSection title="Illustrations" assets={getAssetsByKind('illustration')} />
        </div>
        
        <div className="space-y-8">
          <ColorPalette palette={brandKit.palette} />
          <TypographyGuide typography={brandKit.typography} />
        </div>
      </div>
    </div>
  );
};

export default SharePage;
