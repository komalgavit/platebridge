import type { FeatureItem } from '@/types/feature'

export const STARTER_FEATURES: FeatureItem[] = [
  {
    id: 'react-ts',
    title: 'React 19 + TypeScript',
    description:
      'Strict TypeScript configuration with fast JSX transforms and clean path aliases via @/.',
    badge: 'Core',
  },
  {
    id: 'vite',
    title: 'Vite HMR',
    description:
      'Instant dev server startup and sub-second Hot Module Replacement for rapid iteration.',
    badge: 'Build',
  },
  {
    id: 'tailwind',
    title: 'Tailwind CSS v4',
    description:
      'Zero-config CSS-first setup powered by @tailwindcss/vite for utility-first styling.',
    badge: 'Styling',
  },
  {
    id: 'modular',
    title: 'Modular Architecture',
    description:
      'Organized into layouts, pages, reusable UI primitives, typed data, and shared types.',
    badge: 'Structure',
  },
]
