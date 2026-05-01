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
import { addTeam } from "@/api"
import useAuthHeader from "react-auth-kit/hooks/useAuthHeader"
import { toast } from "@/hooks/use-toast"

import { Team } from "@blipp/db"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export const formSchema = z.object({
    name: z.string().min(2, {
        message: "Namnet måste vara minst 2 tecken långt.",
    }).max(50, {
        message: "Namnet får inte vara längre än 50 tecken.",
    }),
    type: z.enum(["WAGON", "SPECIAL"]).default("WAGON"),
    allowedQuantity: z.number().min(5, {
        message: "Antalet måste vara minst 5.",
    }).default(8),
    allowedRenters: z.number().min(2, {
        message: "Antalet måste vara minst 2.",
    }).default(4),
    size: z.number().min(1, {
        message: "Antalet personer måste vara minst 1.",
    })
})

interface AddTeamFormProps {
    teamData: Team[]
    setTeamData: (data: Team[]) => void
    setOpen: (open: boolean) => void
}

export function AddTeamForm({ setOpen, teamData, setTeamData }: AddTeamFormProps) {
    const authHeader = useAuthHeader()

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            type: "WAGON",
            allowedQuantity: 8,
            allowedRenters: 4,
            size: 1,
        },
    })

    const onSubmit = async (data: z.infer<typeof formSchema>) => {
        if (!authHeader) return;

        try {
            const response = await addTeam({ jwtToken: authHeader, data: data });

            if (response) {
                const name = response.name;
                toast({
                    variant: "default",
                    title: `${name} har lagts till!`,
                    description: "De kan nu börja hyra verktyg.",
                    duration: 4000,
                })
                setTeamData([...teamData, response]);
                setOpen(false);
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Oj! Något gick fel.",
                description: error instanceof Error ? error.message : 'Det var ett problem med att skapa bygglaget.',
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
                                <Input placeholder="Bygglag 1" {...field} />
                            </FormControl>
                            <FormDescription>
                                Namnet på bygglaget.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                        <FormItem>
                            <div className="flex items-center gap-4">
                                <FormLabel>Roll</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Välj typ av bygglag" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value='WAGON'>Ekipage</SelectItem>
                                        <SelectItem value='SPECIAL'>Lösnummer</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <FormDescription>
                                Här väljer du vilken typ av bygglag du vill skapa.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="allowedQuantity"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Antal tillåtna verktyg</FormLabel>
                            <FormControl>
                                <Input
                                    type="number"
                                    min={1}
                                    {...field}
                                    onChange={(e) => field.onChange(parseInt(e.target.value))}
                                />
                            </FormControl>
                            <FormDescription>
                                Hur många verktyg laget är tillåtet att ha ute samtidigt. Standard är 8st.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="allowedRenters"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Antal personer som kan hyra ut</FormLabel>
                            <FormControl>
                                <Input
                                    type="number"
                                    min={2}
                                    {...field}
                                    onChange={(e) => field.onChange(parseInt(e.target.value))}
                                />
                            </FormControl>
                            <FormDescription>
                                Hur många uthyrningskort som kommer ges ut till laget. VC och vVC får alltid varsitt, men man kan lägga till fler. Standard är 4 st.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="size"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Antal byggare i laget</FormLabel>
                            <FormControl>
                                <Input
                                    type="number"
                                    min={1}
                                    {...field}
                                    onChange={(e) => field.onChange(parseInt(e.target.value))}
                                />
                            </FormControl>
                            <FormDescription>
                                Antalet byggare i laget.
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
