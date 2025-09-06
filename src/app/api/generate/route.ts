import { NextResponse } from 'next/server';
import { geminiService } from '../../../services/geminiService';
import { projectStore } from '../../../lib/store';
import { BrandBrief, BrandProject } from '../../../types';
import { logoPresets } from '../../../lib/presets';

export async function POST(request: Request) {
  let brief: BrandBrief;
  try {
    brief = await request.json();
  } catch (error) {
    return NextResponse.json({ error: 'Invalid JSON in request body.' }, { status: 400 });
  }

  try {
    const errors: string[] = [];
    if (!brief.name) errors.push('`name` is required.');
    if (!brief.niche) errors.push('`niche` is required.');
    if (!brief.adjectives || !Array.isArray(brief.adjectives) || brief.adjectives.length === 0) {
      errors.push('`adjectives` must be a non-empty array.');
    }

    if (errors.length > 0) {
      return NextResponse.json(
        { error: `Bad Request. Invalid input: ${errors.join(' ')}` },
        { status: 400 }
      );
    }

    const projectId = `proj_${Date.now()}`;
    const studies = await geminiService.generateStudies(brief, Object.values(logoPresets));

    const newProject: BrandProject = {
      id: projectId,
      brief,
      studies,
      brandKit: null,
      createdAt: Date.now(),
    };
    projectStore.create(newProject);

    return NextResponse.json({ projectId, studies });
  } catch (error) {
    console.error('[API/GENERATE] Error:', error);
    const message = error instanceof Error ? error.message : 'An unexpected error occurred.';
    return NextResponse.json({ error: `Failed to generate studies: ${message}` }, { status: 500 });
  }
}
