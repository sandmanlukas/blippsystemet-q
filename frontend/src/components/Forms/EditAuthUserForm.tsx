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

import { Auth } from "@blipp/db"
import { useEffect } from "react"
import { editAuthUser } from "@/api/user"
import { authRoleToString } from "@/lib/utils"


export const formSchema = z
    .object({
        username: z
            .string()
            .min(2, { message: "Namnet måste vara minst 2 tecken långt." })
            .max(50, { message: "Namnet får inte vara längre än 50 tecken." }).optional(),
        role: z.enum(Object.keys(authRoleToString) as [string, ...string[]]).optional(),
        password: z
            .string()
            .optional()
            .refine((value) => !value || value.length >= 8, {
                message: "Lösenordet måste vara minst 8 tecken långt.",
            })
            .refine((value) => !value || value.length <= 50, {
                message: "Lösenordet får inte vara längre än 50 tecken.",
            }),
        confirmPassword: z.string().optional(),
    })
    .superRefine((data, ctx) => {
        if (data.password && data.confirmPassword && data.password !== data.confirmPassword) {
            ctx.addIssue({
                path: ["confirmPassword"],
                code: z.ZodIssueCode.custom,
                message: "Lösenorden matchar inte.",
            });
        }
    });


interface EditAuthUserFormProps {
    user: Auth
    setOpen: (open: boolean) => void
    onEdit: (user: Auth) => void
}

export function EditAuthUserForm({ user, setOpen, onEdit }: EditAuthUserFormProps) {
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

    useEffect(() => {
        form.reset({
            username: user.username,
            role: user.role,
            password: "",
            confirmPassword: "",
        })
    }, [user, form])

    const onSubmit = async (data: z.infer<typeof formSchema>) => {
        if (!authHeader) return;

        try {
            const filteredData = Object.fromEntries(
                Object.entries(data).filter(([_, value]) => value !== undefined && value !== "")
            );

            if (Object.keys(filteredData).length === 0) {
                toast({
                    variant: "destructive",
                    title: "Ingen data att skicka.",
                    description: "Vänligen fyll i formuläret innan du sparar.",
                    duration: 4000,
                });
                return;
            }

            if (filteredData.password) filteredData.password = filteredData.password.trim();
            if (filteredData.confirmPassword) delete filteredData.confirmPassword;

            const response = await editAuthUser({ jwtToken: authHeader, userId: user.id, data: filteredData });

            if (response) {
                toast({
                    variant: "default",
                    title: `${response.username} har redigerats!`,
                    description: "Hen kan nu logga in.",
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
                                <Select onValueChange={(value) => value && field.onChange} value={field.value}>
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
                            <FormLabel>Nytt Lösenord</FormLabel>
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
                            <FormLabel>Bekräfta Nytt Lösenord</FormLabel>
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
