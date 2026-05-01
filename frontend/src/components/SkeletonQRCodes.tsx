import { Skeleton } from "@/components/ui/skeleton"

const SkeletonQRCodes = () => {
    return (
        <div>
            <div className='grid grid-cols-3 gap-4 mt-4'>
                {[...Array(9)].map((_, i) => (
                    <div key={i} className="relative border-2 w-[250px] h-[150px] flex flex-col items-center justify-center font-sans overflow-hidden p-4">
                        <div className="flex justify-between items-center space-x-4 mb-6 mt-2">
                            <Skeleton className="h-[100px] w-[100px]" />
                            <div>
                                <Skeleton className="h-5 w-[120px] mb-2" /> {/* Team Name */}
                                <Skeleton className="h-4 w-[80px]" /> {/* Role */}
                            </div>
                        </div>
                    </div>

                ))}
            </div>
        </div>
    )
}

export default SkeletonQRCodes
