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
import useAuthHeader from "react-auth-kit/hooks/useAuthHeader"
import { toast } from "@/hooks/use-toast"

import { Wish } from "@blipp/db"
import { useEffect } from "react"
import { editWish } from "@/api/wish"
import { ScrollArea } from "@/components/ui/scroll-area"


interface EditWishFormProps {
    wish: Wish
    setOpen: (open: boolean) => void
    onEdit: (tool: Wish) => void
}

export const editFormSchema = z.object({
    name: z.string().min(1, { message: "Du måste skriva in en önskan." }),
    amount: z.number().min(1, { message: "Du måste skriva in en mängd." }),
    unit: z.string({ message: "Du måste skriva in en enhet." }),
    type: z.enum(['THING', 'CLOTHES']),
    teamId: z.string(),
    image: z.instanceof(File).refine((file) => file.size < 1024 * 1024 * 10, {
        message: 'Bilden måste vara mindre än 10MB.'
    }).optional()
})

export function EditWishForm({ wish, setOpen, onEdit }: EditWishFormProps) {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const authHeader = useAuthHeader()

    const form = useForm<z.infer<typeof editFormSchema>>({
        resolver: zodResolver(editFormSchema),
        defaultValues: {
            name: "",
            amount: 0,
            unit: "st",
            type: wish.type,
            teamId: wish.teamId,
            image: undefined,
        },
    })

    useEffect(() => {
        form.reset({
            name: wish.name,
            amount: wish.amount,
            unit: wish.unit,
            type: wish.type,
            teamId: wish.teamId,
            image: undefined,
        })
    }, [wish, form])

    const onSubmit = async (data: z.infer<typeof editFormSchema>) => {
        if (!authHeader) return;

        try {

            const formData = new FormData();
            formData.append('name', data.name);
            formData.append('amount', data.amount.toString());
            formData.append('unit', data.unit);
            formData.append('type', data.type);
            formData.append('teamId', data.teamId);
            if (data.image) {
                formData.append('image', data.image);
            }

            const response = await editWish({ jwtToken: authHeader, wishId: wish.id, data: formData });

            if (response) {
                const name = response.name;
                toast({
                    variant: "default",
                    title: `${name} har redigerats!`,
                    description: `Det går nu att lämna ut denna önskning.`,
                    duration: 4000,
                })
                onEdit(response);
                setOpen(false);
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Oj! Något gick fel.",
                description: error instanceof Error ? error.message : 'Det var ett problem med att redigera önskningen.',
                duration: 4000,
            })
            console.log(error);
        }

    }

    return (
        <ScrollArea className="max-h-[75vh]">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 p-4 h-auto">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Önskning</FormLabel>
                                <FormControl>
                                    <Input className="min-w-[300px]" placeholder="Önskning" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="amount"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Mängd</FormLabel>
                                <FormControl>
                                    <Input className="min-w-[100px]" placeholder="Mängd" type="number" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="unit"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Enhet</FormLabel>
                                <FormControl>
                                    <Input className="min-w-[50px]" placeholder="Enhet" {...field} />
                                </FormControl>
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
                                {wish.imagePath && !value &&
                                <img
                                        className="object-contain rounded-t-lg mx-auto w-full h-auto"
                                        src={`${backendUrl}/${wish.imagePath}`}
                                        alt="Preview of the previous image"
                                        width={200}
                                        height={200}
                                    />
                                }
                                {value instanceof File &&
                                <img
                                        className="object-contain rounded-t-lg mx-auto w-full h-auto"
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
                                    Ladda upp en bild på önskningen.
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
