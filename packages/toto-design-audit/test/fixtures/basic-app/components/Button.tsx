import { cn } from '@/lib/utils'

export function Button({ className, tone }: { className?: string; tone: string }) {

  return (
    <button className={cn('flex gap-2', className)}
      style={{ fontSize: 13, color: tone }}
    >
      <span className="text-white" />
    </button>
  )
}
