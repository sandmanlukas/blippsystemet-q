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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { addUser } from "@/api"
import useAuthHeader from "react-auth-kit/hooks/useAuthHeader"
import { toast } from "@/hooks/use-toast"

import { User } from "@blipp/db"

export const formSchema = z.object({
    name: z.string().min(2, {
        message: "Namnet måste vara minst 2 tecken långt.",
    }).max(50, {
        message: "Namnet får inte vara längre än 50 tecken.",
    }),
    role: z.enum(['CC', 'CCC', 'GARDVAR', 'KLADCHEF']),
})

interface AddUserFormProps {
    userData: User[]
    setUserData: (data: User[]) => void
    setOpen: (open: boolean) => void
}

export function AddUserForm({ setOpen, userData, setUserData }: AddUserFormProps) {
    const authHeader = useAuthHeader()

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            role: 'CC',
        },
    })

    const onSubmit = async (data: z.infer<typeof formSchema>) => {
        if (!authHeader) return;

        try {
            const response = await addUser({ jwtToken: authHeader, data: data });

            if (response) {
                const name = response.name;
                toast({
                    variant: "default",
                    title: `${name} har lagts till!`,
                    description: "Hen kan nu börja hyra ut verktyg.",
                    duration: 4000,
                })
                setUserData([...userData, response]);
                setOpen(false);
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Oj! Något gick fel.",
                description: error instanceof Error ? error.message : 'Det var ett problem med att skapa användaren.',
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
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Välj roll" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value='CC'>CC</SelectItem>
                                        <SelectItem value='CCC'>CCC</SelectItem>
                                        <SelectItem value='GARDVAR'>Gårdvar</SelectItem>
                                        <SelectItem value='KLADCHEF'>Klädchef</SelectItem>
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
