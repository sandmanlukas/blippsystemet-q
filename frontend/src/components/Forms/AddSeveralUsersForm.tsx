import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import useAuthHeader from "react-auth-kit/hooks/useAuthHeader"
import { toast } from "@/hooks/use-toast"

import { User } from "@blipp/db"
import { addSeveralUsers } from "@/api"

export const formSchema = z.object({
    csvFile: z.instanceof(File, { message: 'Du måste välja en fil.' })
        .refine((file) => file.size < 1024 * 1024 * 10, {
            message: 'Filen måste vara mindre än 10MB.',
        })
})

interface AddSeveralUsersFormProps {
    setUserData: (data: User[]) => void
    setOpen: (open: boolean) => void
}

export function AddSeveralUsersForm({ setOpen, setUserData }: AddSeveralUsersFormProps) {
    const authHeader = useAuthHeader()

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            csvFile: undefined,
        },
    })

    const onSubmit = async (data: z.infer<typeof formSchema>) => {
        if (!authHeader) return;

        try {

            const formData = new FormData();
            formData.append('csvFile', data.csvFile);

            const response = await addSeveralUsers({ jwtToken: authHeader, data: formData });

            if (response) {
                toast({
                    variant: "default",
                    title: `${response.count} användare har lagts till!`,
                    description: "Dessa kan nu börja låna ut.",
                    duration: 4000,
                })
                setUserData(response.users);
                setOpen(false);
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Oj! Något gick fel.",
                description: error instanceof Error ? error.message : 'Det var ett problem med att skapa verktygen. Kontrollera filen.',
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
                    name="csvFile"
                    render={({ field: { value, onChange, ...fieldProps } }) => (
                        <FormItem>
                            <FormLabel>CSV-fil</FormLabel>
                            <FormControl>
                                <Input
                                    {...fieldProps}
                                    placeholder="CSV-fil"
                                    type="file"
                                    accept="text/csv"
                                    onChange={(e) => onChange(e.target.files && e.target.files[0])}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <Button type="submit" className="w-full">Lägg till användare</Button>
            </form>
        </Form >
    )
}
