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
import useAuthHeader from "react-auth-kit/hooks/useAuthHeader"
import { toast } from "@/hooks/use-toast"

import { SpecialTool } from "@blipp/db"
import { formSchema } from "./AddSpecialToolForm"
import { useEffect } from "react"
import { editSpecialTool } from "@/api/tool"


interface EditSpecialToolFormProps {
    tool: SpecialTool
    setOpen: (open: boolean) => void
    onEdit: (tool: SpecialTool) => void
}

export function EditSpecialToolForm({ tool, setOpen, onEdit }: EditSpecialToolFormProps) {
    const authHeader = useAuthHeader()

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            commonTool: false,
        },
    })

    useEffect(() => {
        form.reset({
            name: tool.name,
            commonTool: tool.commonTool,
        })
    }, [tool, form])

    const onSubmit = async (data: z.infer<typeof formSchema>) => {
        if (!authHeader) return;

        try {

            const response = await editSpecialTool({ jwtToken: authHeader, toolId: tool.id, data: data });

            if (response) {
                const name = response.name;
                toast({
                    variant: "default",
                    title: `${name} har redigerats!`,
                    description: `Det går nu att skapa vertyg av typen ${name}.`,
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
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Namn</FormLabel>
                            <FormControl>
                                <Input placeholder="Skruvdragare" {...field} />
                            </FormControl>
                            <FormDescription>
                                Namnet på typen.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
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
                <Button type="submit">Spara</Button>
            </form>
        </Form >
    )
}
