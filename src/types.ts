export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
  phoneNumber?: string;
  location?: string;
}

export type ProjectRole = 'DEVELOPER' | 'TEAM_LEAD' | 'SQA';

export interface Project {
  id: string;
  name: string;
  description?: string;
  creatorId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProjectMember {
  userId: string;
  projectId: string;
  role: ProjectRole;
  user: User;
  isActive: boolean;
  joinedAt: string;
}

export interface Comment {
  id: string;
  user: User;
  content: string;
  timestamp: string;
  parentId?: string;
  reactions: Reaction[];
}

export interface Reaction {
  id: string;
  emoji: string;
  user: User;
  commentId: string;
}

export interface TimeLog {
  id: string;
  user: User;
  duration: string; // e.g. "1h 30m"
  date: string;
  description?: string;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  type: string;
  size: string;
}

export interface Task {
  id: string;
  projectId?: string;
  title: string;
  description?: string;
  acceptanceCriteria?: string;
  attachments: Attachment[];
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'backlog' | 'todo' | 'in-progress' | 'review' | 'staging' | 'done';
  type: 'task' | 'story' | 'bug' | 'feature';
  assignees: User[];
  reporter?: User;
  sqa?: User;
  comments: Comment[];
  timeLogs: TimeLog[];
  dueDate?: string;
  startDate?: string;
  originalEstimate?: string;
  timeTracked?: string;
  code?: string;
}

export interface Activity {
  id: string;
  user: User;
  action: string;
  target: string;
  timestamp: string;
  type: 'complete' | 'comment' | 'archive' | 'create' | 'update';
}

export interface DashboardStat {
  date: string;
  minutes: number;
  label: string;
}

export interface ChatMessage {
  id: string;
  content: string;
  conversationId: string;
  senderId: string;
  sender: {
    id: string;
    name: string;
    email: string;
    avatar: string | null;
  };
  createdAt: string;
  replyToId?: string;
  replyTo?: {
    id: string;
    content: string;
    sender: {
      id: string;
      name: string;
    };
  };
  reactions?: {
    id: string;
    userId: string;
    emoji: string;
    user: {
      name: string;
    };
  }[];
}

export interface ConversationParticipant {
  userId: string;
  conversationId: string;
  joinedAt: string;
  user: User;
}

export interface Conversation {
  id: string;
  name?: string;
  projectId?: string;
  createdAt: string;
  project?: { id: string; name: string };
  participants: ConversationParticipant[];
  messages: ChatMessage[]; // last message only
}
