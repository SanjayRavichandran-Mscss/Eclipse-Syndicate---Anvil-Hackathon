// Type definitions for the CRDT system

export interface Employee {
  id: string;
  name: string;
  email: string;
  password: string;
  designation: string;
  role: 'admin' | 'employee';
  port: number;
  createdAt: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'review' | 'done';
  assigneeId: string;
  createdBy: string;
  createdAt: number;
  updatedBy: string;
  updatedAt: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  designation: string;
}

export const FK_POLICY = 'TOMBSTONE';