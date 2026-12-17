import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { FeatureCard } from '@/components/ui/FeatureCard'
import { STARTER_FEATURES } from '@/data/features'

export function HomePage() {
  const [count, setCount] = useState(0)

  return (
    <div className="space-y-12">
      <section className="rounded-3xl border border-slate-800 bg-gradient-to-b from-slate-900/90 to-slate-950 p-8 sm:p-12">
        <div className="max-w-2xl space-y-5">
          <p className="text-xs font-semibold tracking-widest text-indigo-400 uppercase">
            Clean Modular Foundation
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Welcome to PlateBridge
          </h1>
          <p className="text-base leading-relaxed text-slate-400 sm:text-lg">
            Your React, TypeScript, Vite, and Tailwind CSS workspace is
            configured and ready. Start building components in{' '}
            <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-sm text-indigo-300">
              src/components
            </code>{' '}
            and pages in{' '}
            <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-sm text-indigo-300">
              src/pages
            </code>
            .
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button onClick={() => setCount((prev) => prev + 1)}>
              Interactive Check: {count}
            </Button>
            {count > 0 && (
              <Button variant="secondary" onClick={() => setCount(0)}>
                Reset
              </Button>
            )}
          </div>
        </div>
      </section>

      <section aria-label="Stack overview" className="space-y-4">
        <h2 className="text-lg font-semibold text-white">Included Stack</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {STARTER_FEATURES.map((feature) => (
            <FeatureCard key={feature.id} feature={feature} />
          ))}
        </div>
      </section>
    </div>
  )
}
