import type { FeatureItem } from '@/types/feature'

interface FeatureCardProps {
  feature: FeatureItem
}

export function FeatureCard({ feature }: FeatureCardProps) {
  return (
    <article className="group rounded-2xl border border-slate-800 bg-slate-900/60 p-6 transition-colors hover:border-indigo-500/40 hover:bg-slate-900">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-white">{feature.title}</h2>
        <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
          {feature.badge}
        </span>
      </div>
      <p className="text-sm leading-relaxed text-slate-400">
        {feature.description}
      </p>
    </article>
  )
}
