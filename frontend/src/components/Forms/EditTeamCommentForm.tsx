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
import { ScrollArea } from "@/components/ui/scroll-area"
import useAuthHeader from "react-auth-kit/hooks/useAuthHeader"
import { toast } from "@/hooks/use-toast"

import { Team } from "@blipp/db"
import { teamCommentFormSchema } from "./AddTeamCommentForm"
import { useEffect } from "react"
import { Textarea } from "@/components/ui/textarea"
import { addTeamComment } from "@/api"

interface EditTeamCommentFormProps {
    team: Team
    setOpen: (open: boolean) => void
    onEdit: (team: Team) => void
}

export function EditTeamCommentForm({ team, setOpen, onEdit }: EditTeamCommentFormProps) {
    const authHeader = useAuthHeader()

    const form = useForm<z.infer<typeof teamCommentFormSchema>>({
        resolver: zodResolver(teamCommentFormSchema),
        defaultValues: {
            id: team.id,
            comment: "",
        },
    })

    useEffect(() => {
        form.reset({
            id: team.id,
            comment: team.comment ?? undefined,
        })
    }, [team, form])

    const onSubmit = async (data: z.infer<typeof teamCommentFormSchema>) => {
        if (!authHeader) return;

        try {
            const response = await addTeamComment({ jwtToken: authHeader, data: data });

            if (response) {
                const name = response.name;
                toast({
                    variant: "default",
                    title: "Succé!",
                    description: `Kommentaren för ${name} har redigerats!`,
                    duration: 4000,
                })
                onEdit(response);
                setOpen(false);
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Oj! Något gick fel.",
                description: error instanceof Error ? error.message : 'Det var ett problem med att redigera kommentaren.',
                duration: 4000,
            })
            console.log(error);
        }

    }

    return (
        <ScrollArea className="max-h-[75vh]">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                    <FormField
                        control={form.control}
                        name="comment"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Kommentar</FormLabel>
                                <FormControl>
                                    <Textarea
                                        className="border rounded p-2 w-full"
                                        placeholder="Skriv din kommentar här..."
                                        {...field}
                                    />
                                </FormControl>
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
