import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import useAuthHeader from "react-auth-kit/hooks/useAuthHeader";
import { toast } from "@/hooks/use-toast";
import { WishType } from "@blipp/db";
import { addWishes, TeamWithWishes } from "@/api";

const wishSchema = z.object({
    name: z.string(),
    amount: z.number({ invalid_type_error: "Mängden måste vara ett positivt heltal." }),
    unit: z.string(),
    type: z.enum(['THING', 'CLOTHES']),
    teamId: z.string(),
}).superRefine((data, ctx) => {
    const nameEmpty = data.name.trim() === "";
    const amountEmpty = data.amount <= 0;
    const unitEmpty = data.unit.trim() === "";

    if ((nameEmpty && !unitEmpty && !amountEmpty) || (!nameEmpty && unitEmpty && !amountEmpty) || (!nameEmpty && !unitEmpty && amountEmpty)) {
        if (nameEmpty || unitEmpty) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Alla fälten måste vara ifyllda eller lämnas tomma.",
                path: ["name"],
            });
        }

        if (amountEmpty) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Mängden måste vara större än noll.",
                path: ["amount"],
            });
        }
    }
});

export const formSchema = z.object({
    wishes: z.array(wishSchema),
});

interface AddWishFormProps {
    defaultRows?: number;
    type: WishType
    teamId: string;
    setOpen: (open: boolean) => void;
    setTeam: React.Dispatch<React.SetStateAction<TeamWithWishes>>;
}

export function AddWishForm({
    setOpen,
    type,
    teamId,
    defaultRows = 5,
    setTeam,
}: AddWishFormProps) {
    const authHeader = useAuthHeader();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            wishes: Array.from({ length: defaultRows }, () => ({ name: "", amount: 0, unit: "st", type, teamId })),
        },
    });

    const { fields, append } = useFieldArray({
        control: form.control,
        name: "wishes",
    });

    const onSubmit = async (data: z.infer<typeof formSchema>) => {
        if (!authHeader) return;

        try {
            const filteredData = data.wishes.filter(wish => wish.name !== "" && wish.amount !== 0 && wish.unit !== "");

            if (filteredData.length === 0) {
                toast({
                    variant: "destructive",
                    title: "Inga önskningar",
                    description: "Du måste lägga till minst en önskning.",
                    duration: 4000,
                });
                return;
            }
            const response = await addWishes({ jwtToken: authHeader, data: { wishes: filteredData } });
            if (response) {
                toast({
                    variant: "default",
                    title: `${response.count} önskningar har lagts till!`,
                    description: "Dessa kan nu lämnas ut.",
                    duration: 4000,
                });

                setTeam((prevTeam: TeamWithWishes) => {
                    if (type === "CLOTHES") {
                        return { ...prevTeam, clothesWishes: [...prevTeam.clothesWishes, ...response.data] };
                    } else {
                        return { ...prevTeam, thingWishes: [...prevTeam.thingWishes, ...response.data] };
                    }
                });
                setOpen(false);
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Oj! Något gick fel.",
                description: error instanceof Error ? error.message : 'Det var ett problem med att skapa önskningar.',
                duration: 4000,
            });
            console.log(error);
            setOpen(false);
        }

    };

    return (
        <div className="mx-1">
            <Form {...form} >
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                    {fields.map((field, index) => (
                        <div key={field.id} className="xl:flex xl:flex-row xl:gap-2 border-b pb-2">
                            <FormField
                                control={form.control}
                                name={`wishes.${index}.name`}
                                render={({ field }) => (
                                    <FormItem className="mt-2">
                                        <FormLabel>Önskning</FormLabel>
                                        <FormControl>
                                            <Input className="w-full xl:min-w-[300px]" placeholder="Önskning" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name={`wishes.${index}.amount`}
                                render={({ field }) => (
                                    <FormItem className="mt-2">
                                        <FormLabel>Mängd</FormLabel>
                                        <FormControl>
                                            <Input className="min-w-[100px] w-full xl:w-auto" min={1} placeholder="Mängd" type="number" onChange={(e) => field.onChange(parseInt(e.target.value))} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name={`wishes.${index}.unit`}
                                render={({ field }) => (
                                    <FormItem className="mt-2">
                                        <FormLabel>Enhet</FormLabel>
                                        <FormControl>
                                            <Input className="w-full xl:min-w-[50px] xl:max-w-[100px]" placeholder="Enhet" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    ))}
                    <div className="xl:flex xl:gap-4">
                        <Button className="w-full xl:w-auto mb-2 xl:mb-0" type="button" variant="outline" onClick={() => append({ name: "", amount: 0, unit: "st", type, teamId })}>
                            Lägg till rad
                        </Button>
                        <Button className="w-full xl:w-auto" type="submit">Spara önskningar</Button>
                    </div>
                </form>
            </Form>
        </div>
    );
}