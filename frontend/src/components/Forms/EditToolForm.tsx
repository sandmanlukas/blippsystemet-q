import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import useAuthHeader from "react-auth-kit/hooks/useAuthHeader"
import { toast } from "@/hooks/use-toast"

import { Tool, SpecialTool } from "@blipp/db"
import { formSchema } from "./AddToolForm"
import { useEffect } from "react"
import { editTool } from "@/api/tool"


interface EditToolFormProps {
    tool: Tool
    specialTools: SpecialTool[]
    setOpen: (open: boolean) => void
    onEdit: (tool: Tool) => void
}

export function EditToolForm({ tool, specialTools, setOpen, onEdit }: EditToolFormProps) {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const authHeader = useAuthHeader()

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            specialToolId: undefined,
            commonTool: false,
            countTowardsAllowedQuantity: true,
            description: "",
            quantity: 1,
            image: undefined,
        },
    })

    const specialToolId = form.watch("specialToolId");

    useEffect(() => {
        if (specialToolId !== undefined) {
            form.setValue("commonTool", false)
        }
    }, [specialToolId, form]);

    useEffect(() => {
        form.reset({
            name: tool.name,
            specialToolId: tool.specialToolId ? tool.specialToolId.toString() : undefined,
            commonTool: tool.commonTool,
            countTowardsAllowedQuantity: tool.countTowardsAllowedQuantity,
            description: tool.description,
            quantity: tool.quantity,
            image: undefined,
        })
    }, [tool, form])

    const onSubmit = async (data: z.infer<typeof formSchema>) => {
        if (!authHeader) return;

        try {

            const formData = new FormData();
            formData.append('name', data.name);
            formData.append('specialToolId', data.specialToolId === undefined ? '' : data.specialToolId.toString());
            formData.append('commonTool', data.commonTool.toString());
            formData.append('countTowardsAllowedQuantity', data.countTowardsAllowedQuantity.toString());
            formData.append('description', data.description || '');
            formData.append('quantity', data.quantity.toString());
            if (data.image) {
                formData.append('image', data.image);
            }

            const response = await editTool({ jwtToken: authHeader, toolId: tool.id, data: formData });

            if (response) {
                const name = response.name;
                toast({
                    variant: "default",
                    title: `${name} har redigerats!`,
                    description: "Det går nu att hyra ut.",
                    duration: 4000,
                })
                onEdit(response);
                setOpen(false);
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Oj! Något gick fel.",
                description: error instanceof Error ? error.message : 'Det var ett problem med att redigera verktyget.',
                duration: 4000,
            })
            console.log(error);
        }

    }

    return (
        <ScrollArea className="h-[75vh]">

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Namn</FormLabel>
                                <FormControl>
                                    <Input placeholder="Hammare" {...field} />
                                </FormControl>
                                <FormDescription>
                                    Namnet på verktyget.
                                </FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="specialToolId"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Typ av verktyg</FormLabel>
                                <Select onValueChange={(value) => {
                                    value && field.onChange(value === "" ? undefined : value);
                                }}
                                    value={field.value !== undefined ? field.value : ""}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Välj typ av verktyg" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {specialTools.map(tool => (
                                            <SelectItem value={String(tool.id)} key={tool.id}>{tool.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormDescription>
                                    Här kan du välja en typ av verktyg, detta är för verktyg du har flera och där det gäller att hyra ut rätt specifikt verktyg.
                                </FormDescription>
                                <FormMessage />
                                {field.value !== undefined && (
                                    <Button
                                        type="button"
                                        size="sm"
                                        className="w-full"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            form.setValue("specialToolId", undefined);
                                        }}
                                    >
                                        Rensa
                                    </Button>
                                )}
                            </FormItem>
                        )}
                    />
                    {form.watch("specialToolId") === undefined && (
                        <FormField
                            control={form.control}
                            name="commonTool"
                            render={({ field }) => (
                                <FormItem>
                                    <div className="flex items-center gap-4">
                                        <FormLabel>Vanligt verktyg</FormLabel>
                                        <FormControl>
                                            <Checkbox
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                                className="p-0 bg-secondary data-[state=checked]:bg-secondary text-secondary-foreground data-[state=checked]:text-secondary-foreground"
                                            />
                                        </FormControl>
                                    </div>
                                    <FormDescription>
                                        Vanliga verktyg är verktyg som används ofta och av nästan alla bygglag.
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    )}
                    <FormField
                        control={form.control}
                        name="countTowardsAllowedQuantity"
                        render={({ field }) => (
                            <FormItem>
                                <div className="flex items-center gap-4">
                                    <FormLabel>Räknas mot tillåtet antal verktyg</FormLabel>
                                    <FormControl>
                                        <Checkbox
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                            className="p-0 bg-secondary data-[state=checked]:bg-secondary text-secondary-foreground data-[state=checked]:text-secondary-foreground"
                                        />
                                    </FormControl>
                                </div>
                                <FormDescription>
                                    Om du klickar på denna kryssruta så kommer verktyget att räknas mot tillåtet antal verktyg för ett lag.
                                    För t.e.x skyddsutrusning så kan det vara bra att inte göra detta, så att lag alltid kan låna sånt oavsett
                                    antal verktyg som de har lånat.
                                </FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Beskrivning</FormLabel>
                                <FormControl>
                                    <Textarea placeholder="Beskrivning" {...field} />
                                </FormControl>
                                <FormDescription>
                                    Lägg till en beskrivning av verktyget (om du vill).
                                </FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="quantity"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Antal</FormLabel>
                                <FormControl>
                                    <div className="flex items-center gap-2">
                                        <Checkbox
                                            checked={field.value === -1}
                                            onCheckedChange={(checked) => {
                                                if (checked) {
                                                    field.onChange(-1);
                                                } else {
                                                    field.onChange(1);
                                                }
                                            }}
                                            className="p-0 bg-secondary data-[state=checked]:bg-secondary text-secondary-foreground data-[state=checked]:text-secondary-foreground"
                                        />
                                        <FormDescription>
                                            "Oändligt" antal verktyg. Välj detta om det finns väldigt många av detta verktyg, exempelvis hammare.
                                        </FormDescription>
                                    </div>
                                </FormControl>
                                {field.value !== -1 && (
                                    <>
                                        <FormControl>
                                            <Input
                                                type="number"
                                                min={-1}
                                                {...field}
                                                onChange={(e) => field.onChange(parseInt(e.target.value))}
                                            />
                                        </FormControl>
                                        <FormDescription>
                                            Hur många verktyg som finns. Skriv in exakt antal här om det inte är "oändligt".
                                        </FormDescription>
                                    </>
                                )}
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="image"
                        render={({ field: { value, onChange, ...fieldProps } }) => (
                            <FormItem>
                                <FormLabel>Bild</FormLabel>
                                {tool.imagePath && !value &&
                                    <img
                                        className="object-cover rounded-t-lg mx-auto"
                                        src={`${backendUrl}/${tool.imagePath}`}
                                        alt="Preview of the previous image"
                                        width={200}
                                        height={200}
                                    />
                                }
                                {value instanceof File &&
                                    <img
                                        className="object-cover rounded-t-lg mx-auto"
                                        src={URL.createObjectURL(value)}
                                        alt="Preview of the previous image"
                                        width={200}
                                        height={200}
                                    />
                                }
                                <FormControl>
                                    <Input
                                        {...fieldProps}
                                        placeholder="Bild"
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => onChange(e.target.files && e.target.files[0])}
                                    />
                                </FormControl>
                                <FormDescription>
                                    Ladda upp en bild på verktyget.
                                </FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button type="submit">Spara</Button>
                </form>
            </Form >
        </ScrollArea>
    )
}
