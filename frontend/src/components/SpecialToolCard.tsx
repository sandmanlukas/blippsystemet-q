import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Tool } from '@blipp/db'

export interface SpecialToolProps {
    name: string
    quantity: number
    tools: Tool[]
    onCardClick: () => void
}

const SpecialToolCard = ({ name, quantity, tools, onCardClick }: SpecialToolProps) => {

    const backendUrl = import.meta.env.VITE_BACKEND_URL;

    const fallbackImage = 'uploads/tools/missing_tool.jpg';

    const sortedTools = tools.sort((a, b) => a.name.localeCompare(b.name));

    const allRented = tools.every(tool => tool.quantity === 0);

    return (
        <Card
            className={`flex flex-col mx-auto my-auto w-full h-full hover:shadow-lg transition-shadow cursor-pointer ${allRented ? 'grayscale opacity-50 cursor-not-allowed hover:shadow-none' : ''}`}
            onClick={!allRented ? onCardClick : undefined}
        >
            <CardHeader>
                <CardTitle className="text-sm">Välj modell</CardTitle>
                <CardTitle className="text-xl lg:text-md">{name}</CardTitle>
            </CardHeader>

            <CardContent className={`grid ${tools.length > 1 ? 'grid-cols-2' : 'grid-cols-1'} gap-4`}>
                {sortedTools.slice(0, 4).map(tool => (
                    <img
                        src={`${backendUrl}/${tool.imagePath ? tool.imagePath : fallbackImage}`}
                        alt={tool.name}
                        className={`w-full h-full object-cover rounded-lg ${tool.quantity === 0 ? 'grayscale opacity-50' : ''}`}
                        key={tool.id}
                    />
                ))}
            </CardContent>
            <CardFooter className='mt-auto'>
                <span className="text-gray-600 text-sm dark:text-white">Antal modeller:</span>
                <span className="font-semibold text-md ml-auto">{quantity}</span>
            </CardFooter>
        </Card>
    )
}

export default SpecialToolCard