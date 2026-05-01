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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import useAuthHeader from "react-auth-kit/hooks/useAuthHeader"
import { toast } from "@/hooks/use-toast"

import { User } from "@blipp/db"
import { formSchema } from "./AddUserForm"
import { useEffect } from "react"
import { editUser } from "@/api/user"



interface EditUserFormProps {
    user: User
    setOpen: (open: boolean) => void
    onEdit: (user: User) => void
}

export function EditUserForm({ user, setOpen, onEdit }: EditUserFormProps) {
    const authHeader = useAuthHeader()

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            role: 'CC',
        },
    })

    useEffect(() => {
        form.reset({
            name: user.name,
            role: user.role,
        })
    }, [user, form])

    const onSubmit = async (data: z.infer<typeof formSchema>) => {
        if (!authHeader) return;

        try {
            const response = await editUser({ jwtToken: authHeader, userId: user.id, data: data });

            if (response) {
                const name = response.name;
                toast({
                    variant: "default",
                    title: `${name} har redigerats!`,
                    description: "Hen kan nu börja hyra ut verktyg.",
                    duration: 4000,
                })
                onEdit(response);
                setOpen(false);
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Oj! Något gick fel.",
                description: error instanceof Error ? error.message : 'Det var ett problem med att redigera användaren.',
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
                                <Input placeholder="Ricardo Dijon" {...field} />
                            </FormControl>
                            <FormDescription>
                                Namnet på användaren.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                        <FormItem>
                            <div className="flex items-center gap-4">
                                <FormLabel>Roll</FormLabel>
                                <Select onValueChange={(value) => value && field.onChange} value={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Välj roll" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value='CC'>CC</SelectItem>
                                        <SelectItem value='CCC'>CCC</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <FormDescription>
                                Här väljer du vilken roll du vill användaren ska ha.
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
