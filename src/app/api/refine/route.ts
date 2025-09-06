import { NextResponse } from 'next/server';
import { geminiService } from '../../../../services/geminiService';
import { projectStore } from '../../../../lib/store';
import { LockToken } from '../../../../types';

export async function POST(request: Request) {
  let body: { projectId?: string; message?: string; lockedTokens?: LockToken[] };
  try {
    body = await request.json();
  } catch (error) {
    return NextResponse.json({ error: 'Invalid JSON in request body.' }, { status: 400 });
  }
  
  try {
    const { projectId, message, lockedTokens } = body;
    
    const errors: string[] = [];
    if (!projectId) errors.push('`projectId` is required.');
    if (!message) errors.push('`message` is required.');
    if (lockedTokens && !Array.isArray(lockedTokens)) {
      errors.push('`lockedTokens` must be an array if provided.');
    }

    if (errors.length > 0) {
      return NextResponse.json({ error: `Bad Request. Invalid input: ${errors.join(' ')}` }, { status: 400 });
    }

    const project = projectStore.get(projectId!);
    if (!project) {
      return NextResponse.json({ error: `Project not found. No project exists with ID: ${projectId}` }, { status: 404 });
    }
    if (!project.brandKit) {
      return NextResponse.json({ error: 'Cannot refine. A brand kit has not been generated for this project yet.' }, { status: 404 });
    }

    const { updatedKit, updatedAssets } = await geminiService.refineKit(project.brandKit, message!, lockedTokens || []);

    projectStore.update(projectId!, { brandKit: updatedKit });

    return NextResponse.json({ assetsUpdated: updatedAssets, brandSpec: updatedKit });
  } catch (error) {
    console.error('[API/REFINE] Error:', error);
    const message = error instanceof Error ? error.message : 'An unexpected error occurred.';
    return NextResponse.json({ error: `Failed to refine brand kit: ${message}` }, { status: 500 });
  }
}
