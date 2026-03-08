export interface User {
  id: number;
  username: string;
  role: 'student' | 'staff';
}

export interface Issue {
  id: number;
  title: string;
  description: string;
  category: string;
  location: string;
  status: 'Pending' | 'In Progress' | 'Resolved';
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  user_id?: number;
  image_url?: string;
  votes: number;
  sentiment?: string;
  urgency_score: number;
  escalation_level: number;
  created_at: string;
  updated_at: string;
  resolved_at?: string;
}

export interface Comment {
  id: number;
  issue_id: number;
  author_id: number;
  author_name: string;
  text: string;
  created_at: string;
}

export interface Notification {
  id: number;
  user_id: number;
  text: string;
  is_read: number;
  created_at: string;
}

export interface AnalyticsData {
  categoryStats: { category: string; count: number }[];
  locationStats: { location: string; count: number }[];
  staffStats: { username: string; resolved_count: number; total_resolution_time: number }[];
  healthScores: { location: string; score: number }[];
}

export type UserRole = 'student' | 'staff';
