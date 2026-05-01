import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { HiChevronUpDown } from "react-icons/hi2";
import { useState, useRef, useEffect } from "react";

import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"

import useAuthHeader from "react-auth-kit/hooks/useAuthHeader"
import { toast } from "@/hooks/use-toast"

import { Team } from "@blipp/db"
import { addTeamComment } from "@/api";

export const teamCommentFormSchema = z.object({
    id: z.string(),
    comment: z.string().min(1, {
        message: "Du måste skriva något i kommentaren.",
    }
    )
})

interface AddTeamCommentFormProps {
    teamData: Team[]
    setTeamData: (data: Team[]) => void
    setOpen: (open: boolean) => void
}

export function AddTeamCommentForm({ setOpen, teamData, setTeamData }: AddTeamCommentFormProps) {
    const authHeader = useAuthHeader()
    const [popoverOpen, setPopoverOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const popoverRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    const form = useForm<z.infer<typeof teamCommentFormSchema>>({
        resolver: zodResolver(teamCommentFormSchema),
        defaultValues: {
            id: "",
            comment: "",
        },
    })

    useEffect(() => {
        if (popoverOpen && searchInputRef.current) {
            setTimeout(() => {
                searchInputRef.current?.focus();
            }, 10);
        }
    }, [popoverOpen]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
                setPopoverOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    useEffect(() => {
        const teamId = form.getValues().id;
        if (teamId) {
            const selectedTeam = teamData.find(team => team.id === teamId);
            if (selectedTeam && selectedTeam.comment) {
                form.setValue("comment", selectedTeam.comment);
            } else {
                form.setValue("comment", "");
            }
        }
    }, [form.watch("id"), teamData]);

    const filteredTeams = searchQuery
        ? teamData.filter(team =>
            team.name.toLowerCase().includes(searchQuery.toLowerCase()))
        : teamData;

    const onSubmit = async (data: z.infer<typeof teamCommentFormSchema>) => {
        if (!authHeader) return;

        try {
            const response = await addTeamComment({ jwtToken: authHeader, data: data });
            if (response) {
                toast({
                    variant: "default",
                    title: `Succé!`,
                    description: "Kommentaren har lagts till.",
                    duration: 4000,
                })

                const updatedTeamData = teamData.map(team =>
                    team.id === response.id ? response : team
                );

                if (!updatedTeamData.find(team => team.id === response.id)) {
                    updatedTeamData.push(response);
                }

                setTeamData(updatedTeamData);
                setOpen(false);
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Oj! Något gick fel.",
                description: error instanceof Error ? error.message : 'Det var ett problem med att skapa kommentaren.',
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
                    name="id"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                            <FormLabel>Lag</FormLabel>
                            <div className="relative">
                                <Button
                                    type="button"
                                    variant="outline"
                                    role="combobox"
                                    className="w-[200px] justify-between"
                                    onClick={() => setPopoverOpen(!popoverOpen)}
                                >
                                    {field.value
                                        ? teamData.find(
                                            (team) => team.id === field.value
                                        )?.name
                                        : "Välj lag"}
                                    <HiChevronUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>

                                {popoverOpen && (
                                    <div
                                        ref={popoverRef}
                                        className="absolute z-50 w-[200px] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md animate-in fade-in-80 top-[100%] left-0 mt-1"
                                    >
                                        <div className="flex items-center border-b px-3">
                                            <input
                                                ref={searchInputRef}
                                                className="flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
                                                placeholder="Sök lag..."
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                autoComplete="off"
                                            />
                                        </div>
                                        <div className="max-h-[300px] overflow-auto">
                                            {filteredTeams.length === 0 ? (
                                                <div className="py-6 text-center text-sm">
                                                    Inget lag hittades.
                                                </div>
                                            ) : (
                                                filteredTeams.map((team) => (
                                                    <div
                                                        key={team.id}
                                                        className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
                                                        onClick={() => {
                                                            form.setValue("id", team.id);
                                                            form.clearErrors("id");
                                                            setPopoverOpen(false);
                                                            setSearchQuery("");
                                                        }}
                                                    >
                                                        {team.name}
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                            <FormMessage />
                        </FormItem>
                    )}
                />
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
    )
}
