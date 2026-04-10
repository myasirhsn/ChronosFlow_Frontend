import { Task, User, Activity } from './types';

export const MOCK_USERS: User[] = [
  {
    id: '1',
    name: 'Alex Rivera',
    email: 'alex@flow.architect',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAoKIOiQDtDsg-CMva1NIz18nnQQ4mQmff9bs46qiABBvua2Bsbm2kh5fUUJoONKEAgHRWv4FvBKfx9uT3iUh-7-AsHCKMgsn9DsVl2PMY6IJsY8we7TBl8YS-khHS1J4P8kXfdRwYED3o-VBEFgLF3YHpDGRzWEMc5ioA4zse3Act3T8eGDdrCztasV9VCdjuxtxAA1SGEAAkjsyCKm2CWMUN8zc-M4ltVBz5V-YUqcw4r47K_J3Yzg-GSwBclXf4IKSdnaSwSq6zT',
    role: 'Architect Mode Active'
  },
  {
    id: '2',
    name: 'Sam',
    email: 'sam@flow.architect',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBeDGAqdfczPeULCaBoXHRpjsGzD0bHoDhaFkz5TRtM897Q71e26TGMaZ74NvcHO94QHanjMJF7-HzTfsQpTgn4lS8_IIpU7gnLMtQysQqWOHlCogHQX6CI8IPbBQwDmsA5XkX9rMl0N4ru51M2lWOLAehrlXiWd-TvDSwyZpiaZf45ccytbDiJx3ydJ1cVYYwdBUhBWSTj-Pzs2GLF5LJycJprztjRktM5d7_rMBUlIFfpV0PzGNXltIqOLBj4ZsLjvv9ryixKYwH_',
    role: 'Creative Director'
  },
  {
    id: '3',
    name: 'Jane',
    email: 'jane@flow.architect',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDZhSSCgal-L8jGeNg0v3WvWdlLe2wCDCB3smqt_xpzq7LDoRw2kg65lydof6zkPlGwwXX2P2mBlXkgFfGaLzBKGeeO6V8Nct_ONxaOkNPYKGgH-ReIe3zEbKYZygzK2F-9tD8RRk12ryT41oqafeW4A2nCQv-NqxTE3fgrIlcmxL7wEADB1c2iboAcrBAMEfrPA178xJaHczLSMrxrsH4cGFG_fO3czSCKWzEfFHDY1F9fDBabSeUDi23W0wvYiQIo2gdtKLQwPWCT',
    role: 'Lead Designer'
  }
];

export const MOCK_TASKS: Task[] = [
  {
    id: 'CH-124',
    title: 'Initial Wireframing for Dashboard',
    description: 'Create low-fidelity wireframes for the main dashboard view.',
    acceptanceCriteria: 'All main widgets are represented. Navigation is clear.',
    attachments: [],
    priority: 'low',
    status: 'todo',
    type: 'task',
    assignees: [MOCK_USERS[0]],
    reporter: MOCK_USERS[1],
    sqa: MOCK_USERS[2],
    comments: [],
    timeLogs: [],
    dueDate: 'Nov 24',
    startDate: 'Nov 20',
    originalEstimate: '8h',
    timeTracked: '00:00'
  },
  {
    id: 'CH-131',
    title: 'Fix API Bugs in Auth Flow',
    description: 'Resolve the 500 error when logging in with social providers.',
    acceptanceCriteria: 'Social login works for Google and GitHub.',
    attachments: [],
    priority: 'high',
    status: 'todo',
    type: 'bug',
    assignees: [MOCK_USERS[1], MOCK_USERS[2]],
    reporter: MOCK_USERS[0],
    sqa: MOCK_USERS[2],
    comments: [
      { id: 'c1', user: MOCK_USERS[0], content: 'Checking the token validation logic.', timestamp: '2 hours ago', reactions: [] }
    ],
    timeLogs: [
      { id: 'tl1', user: MOCK_USERS[1], duration: '1h 15m', date: '2026-03-31', description: 'Debugging auth middleware' }
    ],
    dueDate: 'Today',
    startDate: 'Yesterday',
    originalEstimate: '4h',
    timeTracked: '01:15'
  },
  {
    id: 'CH-135',
    title: 'Update UI Components to v3.0',
    description: 'Migrate all components to the new design system tokens.',
    acceptanceCriteria: 'All components pass the accessibility audit.',
    attachments: [],
    priority: 'medium',
    status: 'in-progress',
    type: 'story',
    assignees: [MOCK_USERS[0]],
    reporter: MOCK_USERS[2],
    sqa: MOCK_USERS[1],
    comments: [],
    timeLogs: [],
    dueDate: 'Nov 22',
    startDate: 'Nov 18',
    originalEstimate: '16h',
    timeTracked: '02:45'
  },
  {
    id: 'CH-110',
    title: 'Dark Mode Tonal Hierarchy Check',
    description: 'Ensure all dark mode colors follow the WCAG contrast guidelines.',
    acceptanceCriteria: 'Contrast ratio is at least 4.5:1 for all text.',
    attachments: [],
    priority: 'high',
    status: 'review',
    type: 'task',
    assignees: [MOCK_USERS[2]],
    reporter: MOCK_USERS[1],
    sqa: MOCK_USERS[0],
    comments: [],
    timeLogs: [],
    dueDate: 'Done',
    startDate: 'Nov 15',
    originalEstimate: '2h',
    timeTracked: '04:20'
  }
];

export const MOCK_ACTIVITIES: Activity[] = [
  {
    id: 'a1',
    user: MOCK_USERS[0],
    action: 'completed',
    target: 'Task A: Wireframe Finalization',
    timestamp: '2 hours ago',
    type: 'complete'
  },
  {
    id: 'a2',
    user: MOCK_USERS[1],
    action: 'commented on',
    target: 'Task B: Client Feedback',
    timestamp: '4 hours ago',
    type: 'comment'
  },
  {
    id: 'a3',
    user: MOCK_USERS[0],
    action: 'archived',
    target: 'Project Neo-Brutalism',
    timestamp: 'Yesterday',
    type: 'archive'
  },
  {
    id: 'a4',
    user: MOCK_USERS[2],
    action: 'created',
    target: 'Sprint 4 Planning',
    timestamp: 'Yesterday',
    type: 'create'
  }
];
