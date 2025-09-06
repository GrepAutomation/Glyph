import { BrandKit, Asset } from '../types';

// These are loaded from the CDN scripts in index.html
declare const JSZip: any;
declare const saveAs: any;

function generateFileName(asset: Asset, index: number): string {
  const extension = 'png'; // Assuming all generated images are PNGs
  const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  
  const namePart = asset.name ? `-${slug(asset.name)}` : `-${index}`;
  
  return `${asset.kind}${namePart}.${extension}`;
}

export const exportBrandKitZip = async (brandKit: BrandKit): Promise<void> => {
    if (typeof JSZip === 'undefined' || typeof saveAs === 'undefined') {
        throw new Error('JSZip or FileSaver not loaded. Cannot export.');
    }

    const zip = new JSZip();
    const assetsFolder = zip.folder('assets');
    if (!assetsFolder) throw new Error('Could not create assets folder in zip.');

    // 1. Create brand.json
    const brandSpec = {
        name: brandKit.name,
        tagline: brandKit.tagline,
        palette: brandKit.palette,
        typography: brandKit.typography,
        assets: brandKit.assets.map((asset, i) => ({
            kind: asset.kind,
            url: `assets/${generateFileName(asset, i)}`, // Relative path in the zip
            width: asset.width,
            height: asset.height,
            name: asset.name,
        })),
    };
    zip.file('brand.json', JSON.stringify(brandSpec, null, 2));

    // 2. Fetch all images and add them to the zip
    const imagePromises = brandKit.assets.map(async (asset, i) => {
        try {
            // Using a proxy for picsum.photos to avoid potential CORS issues in some environments.
            const response = await fetch(asset.url);
            if (!response.ok) {
                console.error(`Failed to fetch ${asset.url}: ${response.statusText}`);
                return;
            }
            const blob = await response.blob();
            const fileName = generateFileName(asset, i);
            assetsFolder.file(fileName, blob);
        } catch (error) {
            console.error(`Error fetching or adding asset ${asset.url} to zip:`, error);
        }
    });

    await Promise.all(imagePromises);

    // 3. Generate and download the zip file
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const zipFileName = `glyph-kit-${brandKit.name.toLowerCase().replace(/\s+/g, '-')}.zip`;
    saveAs(zipBlob, zipFileName);
};
