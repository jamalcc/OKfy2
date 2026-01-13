
export enum UserRole {
  ADMIN = 'admin',
  EDITOR = 'editor',
  VIEWER = 'viewer'
}

export interface Workspace {
  id: string;
  name: string;
  ownerId: string;
}

export interface Pipeline {
  id: string;
  name: string;
  description: string;
  phases: Phase[];
}

export interface Phase {
  id: string;
  name: string;
  color: string;
  order: number;
  slaDays?: number;
  requiredFields: string[]; // Field IDs
}

export interface Card {
  id: string;
  title: string;
  description: string;
  phaseId: string;
  data: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface Automation {
  id: string;
  trigger: 'phase_change' | 'field_filled' | 'timer';
  conditions: any[];
  actions: any[];
  active: boolean;
}
