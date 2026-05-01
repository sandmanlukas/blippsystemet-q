import { Skeleton } from "@/components/ui/skeleton"

const SkeletonToolGrid = () => {
    return (
        <div className='mx-1'>
            <h2 className='text-lg font-bold mb-4'>Vanliga verktyg</h2>
            <div className='grid grid-cols-4 gap-4 mb-4'>
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="flex flex-col space-y-3">
                        <Skeleton className="h-[125px] w-full rounded-xl" />
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-[80%]" />
                        </div>
                    </div>
                ))}
            </div>

            <h2 className='text-lg font-bold mb-4'>Alla verktyg</h2>
            <div className='grid grid-cols-4 gap-4 mb-2'>
                {[...Array(8)].map((_, i) => (
                    <div key={i} className="flex flex-col space-y-3">
                        <Skeleton className="h-[125px] w-full rounded-xl" />
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-[80%]" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default SkeletonToolGrid
