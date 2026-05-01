
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"

import { Tool, SpecialTool } from "@blipp/db"
import ToolCard from "../ToolCard"
import { DialogDescription } from "@radix-ui/react-dialog"
interface SpecialToolDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    specialTool: SpecialTool
    tools: Tool[]
    onAddToCart: (tool: Tool) => void
}

export function SpecialToolsDialog({ open, onOpenChange, tools, specialTool, onAddToCart }: SpecialToolDialogProps) {

    const sortedTools = tools.sort((a, b) => a.name.localeCompare(b.name));

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent style={sortedTools.length === 1 ? { maxWidth: '300px', margin: '0 auto' } : {}} className="w-11/12 sm:max-w-md rounded-sm">
                <DialogHeader>
                    <DialogTitle>{specialTool.name}</DialogTitle>
                </DialogHeader>
                <DialogDescription>
                    Här ser du de olika verktygen som du kan låna ut.
                </DialogDescription>
                <ScrollArea className="max-h-[75vh]">
                    <div
                        className={`md:grid space-y-2 md:space-y-0 md:gap-4 mb-2 ${sortedTools.length > 1 ? 'md:grid-cols-2' : 'md:grid-cols-1'}`}
                        style={sortedTools.length === 1 ? { maxWidth: '300px', margin: '0 auto' } : {}}
                    >
                        {sortedTools.map((tool) => (
                            <ToolCard
                                name={tool.name}
                                quantity={tool.quantity}
                                countTowardsAllowedQuantity={tool.countTowardsAllowedQuantity}
                                displayQuantity={false}
                                imagePath={tool.imagePath}
                                onAddToCart={() => onAddToCart(tool)}
                                key={tool.id} />
                        ))}
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>

    )
}
