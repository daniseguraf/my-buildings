export const TECH_STACK = [
  'NestJS',
  'React',
  'TypeScript',
  'Prisma',
  'PostgreSQL',
]

export const FEATURES = [
  {
    icon: '🏢',
    title: 'Building & Property Management',
    description:
      'Full CRUD operations for properties (Residential, Commercial, Mixed), floor and unit tracking, contact records, and role-based permissions.',
    tags: ['CRUD Operations', 'Building Classification', 'Unit Administration'],
  },
  {
    icon: '📅',
    title: 'Common Areas & Reservation System',
    description:
      'Manage shared facilities, capacity, and operating hours. Real-time booking system with automatic overlap prevention, duration limits, and reservation status tracking.',
    tags: [
      'Overlap Prevention',
      'Operating Hours Validation',
      'Status Workflow',
    ],
  },
  {
    icon: '🔒',
    title: 'Auth, RBAC & Full-Stack Monorepo',
    description:
      'Secure JWT authentication, distinct views for Managers & Residents, shared TypeScript types across NestJS API and React, Prisma ORM, and PostgreSQL.',
    tags: ['JWT & RBAC', 'Shared Types', 'Monorepo (pnpm)'],
  },
  {
    icon: '🚀',
    title: 'Deployment',
    description:
      'Frontend on Vercel • Backend & DB on Railway • Docker Compose',
    tags: ['Vercel', 'Railway', 'Docker Compose'],
  },
]

export const DEMO_ACCOUNTS = [
  {
    role: 'Building Manager',
    icon: '🏢',
    description: 'Manage buildings, common areas, and reservation schedules',
    email: 'manager@mybuildings.com',
    password: '1234ABCabc$',
  },
  {
    role: 'Resident',
    icon: '🔑',
    description: 'View building info, submit and track common area bookings',
    email: 'resident@mybuildings.com',
    password: '1234ABCabc$',
  },
]
