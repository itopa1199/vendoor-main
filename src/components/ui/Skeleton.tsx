import { cn } from '@/lib/utils'

interface SkeletonProps { className?: string }

export function Skeleton({ className }: SkeletonProps) {
  return <div className={cn('skeleton', className)} />
}

export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-[10px] overflow-hidden border border-[#E8E8E8] flex flex-col">
      <Skeleton className="h-[170px] w-full rounded-none" />
      <div className="p-3 flex flex-col gap-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-4 w-2/5 mt-1" />
        <Skeleton className="h-9 w-full mt-1" />
      </div>
    </div>
  )
}

export function VendorCardSkeleton() {
  return (
    <div className="bg-white rounded-[10px] overflow-hidden border border-[#E8E8E8] w-[200px] flex-shrink-0">
      <Skeleton className="h-[90px] w-full rounded-none" />
      <div className="p-3 flex flex-col gap-2">
        <Skeleton className="h-3 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  )
}
