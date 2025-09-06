import { BrandProject } from '../types';

// Simple in-memory store for hackathon purposes.
// Data is not persisted between server restarts.
const projects = new Map<string, BrandProject>();

export const projectStore = {
  create: (project: BrandProject): BrandProject => {
    projects.set(project.id, project);
    return project;
  },
  get: (id: string): BrandProject | undefined => {
    return projects.get(id);
  },
  update: (id: string, updates: Partial<BrandProject>): BrandProject | undefined => {
    const project = projects.get(id);
    if (project) {
      const updatedProject = { ...project, ...updates };
      projects.set(id, updatedProject);
      return updatedProject;
    }
    return undefined;
  },
  list: (): BrandProject[] => {
    return Array.from(projects.values());
  },
  clear: (): void => {
      projects.clear();
  }
};
