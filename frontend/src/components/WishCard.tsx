import { WishType } from '@blipp/db'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card'
import { Button } from '@/components/ui/button'

import { FaGears } from "react-icons/fa6";
import { GiClothes } from "react-icons/gi";



export interface WishProps {
    name: string
    amount: number
    unit: string
    imagePath: string | null
    type: WishType
    onAddToCart?: (tool: WishProps) => void
}

const WishCard = (props: WishProps) => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;

    const handleClick = () => {
        if (props.onAddToCart) {
            props.onAddToCart(props)
        }
    }

    return (
        <Card
            className='flex flex-col mx-auto my-auto w-full h-full max-w-md'
        >
            <CardHeader>
                <CardTitle className="text-xl lg:text-md mt-4">{props.name}</CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center items-center w-full h-full">
                {props.imagePath ? (
                    <img
                        src={`${backendUrl}/${props.imagePath}`}
                        alt={props.name}
                        className="object-cover rounded-t-lg max-w-full h-auto"
                    />
                ) : props.type === 'THING' ? (
                    <FaGears size={65} />
                ) : (
                    <GiClothes size={65} />
                )}
            </CardContent>
            <CardFooter className='mt-auto flex flex-col justify-between items-center'>
                <div className='flex justify-between w-full mb-1'>
                    <span className="text-gray-600 text-sm">Mängd:</span>
                    <span className="font-semibold text-md ml-auto">{props.amount} {props.unit}</span>
                </div>
                <Button className='w-full' onClick={handleClick}>Lägg till i kundvagn</Button>
            </CardFooter>
        </Card>
    )
}

export default WishCard
