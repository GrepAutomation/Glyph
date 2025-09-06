import { NextRequest, NextResponse } from 'next/server';
import { projectStore } from '../../../lib/store';
import { Asset } from '../../../types';
import JSZip from 'jszip';

function generateFileName(asset: Asset, index: number): string {
  const extension = 'png';
  const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const namePart = asset.name ? `-${slug(asset.name)}` : `-${index}`;
  return `${asset.kind}${namePart}.${extension}`;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const projectId = searchParams.get('projectId');

  if (!projectId) {
    return NextResponse.json({ error: 'Bad Request. Query parameter "projectId" is required.' }, { status: 400 });
  }

  const project = projectStore.get(projectId);

  if (!project) {
    return NextResponse.json({ error: `Project not found. No project exists with ID: ${projectId}` }, { status: 404 });
  }
  
  if (!project.brandKit) {
    return NextResponse.json({ error: 'Cannot export. A brand kit has not been generated for this project yet.' }, { status: 404 });
  }

  try {
    const { brandKit } = project;
    const zip = new JSZip();

    // Create brand.json, explicitly including preset information for assets
    const brandSpec = {
        ...brandKit,
        assets: brandKit.assets.map((asset, i) => {
            const finalAsset: Partial<Asset> & { url: string; kind: string; width: number; height: number; } = {
                kind: asset.kind,
                url: `assets/${generateFileName(asset, i)}`,
                width: asset.width,
                height: asset.height,
            };

            if (asset.name) finalAsset.name = asset.name;
            if (asset.presetId) finalAsset.presetId = asset.presetId;
            if (asset.presetName) finalAsset.presetName = asset.presetName;
            
            return finalAsset;
        }),
    };
    zip.file('brand.json', JSON.stringify(brandSpec, null, 2));

    const assetsFolder = zip.folder('assets');
    if (assetsFolder) {
        brandKit.assets.forEach((asset, i) => {
            const fileName = generateFileName(asset, i);
            assetsFolder.file(
                fileName, 
                `This is a placeholder for the image that would be at ${asset.url}`
            );
        });
    }

    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' });
    const zipFileName = `glyph-kit-${brandKit.name.toLowerCase().replace(/\s+/g, '-')}.zip`;

    return new NextResponse(zipBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${zipFileName}"`,
      },
    });
  } catch (error) {
    console.error(`[API/EXPORT] Failed to create ZIP for project ${projectId}:`, error);
    const message = error instanceof Error ? error.message : 'An unexpected error occurred.';
    return NextResponse.json({ error: `Failed to export brand kit: ${message}` }, { status: 500 });
  }
}
