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
import { addAuthUser } from "@/api"
import useAuthHeader from "react-auth-kit/hooks/useAuthHeader"
import { toast } from "@/hooks/use-toast"

import { Auth } from "@blipp/db"
import { authRoleToString } from "@/lib/utils"

export const formSchema = z
    .object({
        username: z
            .string()
            .min(2, { message: "Namnet måste vara minst 2 tecken långt." })
            .max(50, { message: "Namnet får inte vara längre än 50 tecken." }),
        role: z.enum(Object.keys(authRoleToString) as [string, ...string[]]),
        password: z
            .string()
            .min(8, { message: "Lösenord måste vara minst 8 tecken långt." })
            .max(50, { message: "Lösenordet får inte vara längre än 50 tecken." }),
        confirmPassword: z.string(),
    })
    .superRefine((data, ctx) => {
        if (data.password !== data.confirmPassword) {
            ctx.addIssue({
                path: ["confirmPassword"],
                code: z.ZodIssueCode.custom,
                message: "Lösenorden matchar inte.",
            });
        }
    });


interface AddAuthUserFormProps {
    userData: Auth[]
    setUserData: (data: Auth[]) => void
    setOpen: (open: boolean) => void
}

export function AddAuthUserForm({ setOpen, userData, setUserData }: AddAuthUserFormProps) {
    const authHeader = useAuthHeader()

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            username: "",
            role: 'CCC',
            password: "",
            confirmPassword: "",
        },
    })

    const onSubmit = async (data: z.infer<typeof formSchema>) => {
        if (!authHeader) return;

        try {
            const response = await addAuthUser({ jwtToken: authHeader, data: {username: data.username, role: data.role, password: data.password} });

            if (response) {
                const user = response.user;
                toast({
                    variant: "default",
                    title: `${user.username} har lagts till!`,
                    description: "Hen kan nu logga in i Blippsystemet.",
                    duration: 4000,
                })
                setUserData([...userData, user]);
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
                    name="username"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Användarnamn</FormLabel>
                            <FormControl>
                                <Input placeholder="Ricardo Dijon" {...field} />
                            </FormControl>
                            <FormDescription>
                                Användarnamnet för att logga in med.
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
                                        {Object.entries(authRoleToString).map(([key, value]) => (
                                            <SelectItem key={key} value={key}>{value}</SelectItem>
                                        ))}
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
                <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Lösenord</FormLabel>
                            <FormControl>
                                <Input type="password" placeholder="Lösenord" {...field} />
                            </FormControl>
                            <FormDescription>
                                Lösenordet för att logga in.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Bekräfta Lösenord</FormLabel>
                            <FormControl>
                                <Input type="password" placeholder="Bekräfta Lösenord" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <Button type="submit">Spara</Button>
            </form>
        </Form >
    )
}
