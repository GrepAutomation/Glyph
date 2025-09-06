import { NextResponse } from 'next/server';
import { geminiService } from '../../../../services/geminiService';
import { projectStore } from '../../../../lib/store';
import { BrandKit } from '../../../../types';

export async function POST(request: Request) {
  let body: { projectId?: string; selectedPresets?: string[] };
  try {
    body = await request.json();
  } catch (error) {
    return NextResponse.json({ error: 'Invalid JSON in request body.' }, { status: 400 });
  }

  try {
    const { projectId, selectedPresets } = body;

    const errors: string[] = [];
    if (!projectId) {
      errors.push('`projectId` is required.');
    }
    if (!selectedPresets || !Array.isArray(selectedPresets) || selectedPresets.length === 0) {
      errors.push('`selectedPresets` must be a non-empty array.');
    }
    
    if (errors.length > 0) {
      return NextResponse.json({ error: `Bad Request. Invalid input: ${errors.join(' ')}` }, { status: 400 });
    }
    
    const project = projectStore.get(projectId!);
    if (!project) {
      return NextResponse.json({ error: `Project not found. No project exists with ID: ${projectId}` }, { status: 404 });
    }

    const brandKit: BrandKit = await geminiService.generateFullBrandKit(project.brief, selectedPresets!, projectId!);
    
    projectStore.update(projectId!, { brandKit });

    return NextResponse.json({ brandSpec: brandKit });
  } catch (error) {
    console.error('[API/PROMOTE] Error:', error);
    const message = error instanceof Error ? error.message : 'An unexpected error occurred.';
    return NextResponse.json({ error: `Failed to promote studies: ${message}` }, { status: 500 });
  }
}
