import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card'

export interface ToolProps {
    name: string
    quantity: number
    imagePath: string
    countTowardsAllowedQuantity: boolean
    displayQuantity: boolean
    onAddToCart?: (tool: ToolProps) => void
}

const ToolCard = (props: ToolProps) => {

    const backendUrl = import.meta.env.VITE_BACKEND_URL;

    const handleClick = () => {
        if (props.quantity !== 0 && props.onAddToCart) {
            props.onAddToCart(props)
        }
    }

    const fallbackImage = 'uploads/tools/missing_tool.jpg'
    return (
        <Card
            className={`flex flex-col mx-auto my-auto w-full h-full max-w-md transition-shadow
         ${props.quantity === 0 ? 'grayscale opacity-50 cursor-not-allowed hover:shadow-none' : ''}`}
        >
            <CardHeader>
                <CardTitle className="text-xl lg:text-md mt-4 dark:text-foreground">{props.name}</CardTitle>
                {!props.countTowardsAllowedQuantity && (
                    <CardTitle className="text-sm font-medium">Räknas inte mot totalt antal verktyg</CardTitle>
                )}
            </CardHeader>
            <CardContent className="flex justify-center items-center w-full h-full">
                <img
                    src={`${backendUrl}/${props.imagePath ? props.imagePath : fallbackImage}`}
                    alt={props.name}
                    className="object-cover rounded-t-lg max-w-full h-auto"
                />
            </CardContent>
            <CardFooter className='mt-auto flex flex-col justify-between items-center'>
                {props.displayQuantity && (
                    <div className='flex justify-between w-full mb-1'>
                        <span className="text-gray-600 text-sm dark:text-foreground">Tillgängliga:</span>
                        <span className="font-semibold text-md ml-auto dark:text-foreground">{props.quantity >= 0 ? props.quantity : '\u221E'}</span>
                    </div>
                )}
                <Button disabled={props.quantity === 0} className='w-full' onClick={handleClick}>Lägg till i kundvagn</Button>
            </CardFooter>
        </Card>
    )
}

export default ToolCard