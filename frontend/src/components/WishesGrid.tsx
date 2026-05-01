import { useEffect, useState } from "react";
import { Tool, Wish, AuthRole, WishType, Team } from "@blipp/db";
import { toast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { TeamWithWishes } from "@/api";
import WishCard from "./WishCard";
import { Link } from "react-router";
import { AddWishDialog } from "./Dialogs/AddWishDialog";

interface WishesGridProps {
    wishes: Wish[];
    cart: (Tool | Wish)[];
    type: WishType;
    loanedWishes: Wish[];
    mode: string;
    role?: AuthRole;
    wishesReturned: boolean;
    team?: Team | null;
    onCartUpdate: (cart: (Tool | Wish)[]) => void;
    onOpenDialog: () => void;
    setTeamWishes: React.Dispatch<React.SetStateAction<TeamWithWishes>>;
    setLoanedWishes: React.Dispatch<React.SetStateAction<TeamWithWishes>>;
    setShoppingCart: (cart: (Tool | Wish)[]) => void;
}

const WishesGrid = ({
    wishes,
    cart,
    type,
    loanedWishes,
    mode,
    role,
    wishesReturned,
    team,
    onCartUpdate,
    onOpenDialog,
    setTeamWishes,
    setLoanedWishes,
    setShoppingCart,
}: WishesGridProps) => {
    const [filteredWishes, setFilteredWishes] = useState<Wish[]>([]);
    const [filteredLoanedWishes, setFilteredLoanedWishes] = useState<Wish[]>([]);
    const [filterWishes, setFilterWishes] = useState<string>("");
    const [filterLoanedWishes, setFilterLoanedWishes] = useState<string>("");

    const handleAddToCart = (wish: Wish) => {
        if (role === "ADMIN") {
            toast({
                variant: "destructive",
                title: "Admins kan inte låna ut önskningar.",
                description:
                    "Du kan inte låna ut/lämna tillbaka önskningar när du är admin.",
                duration: 4000,
            });
            return;
        }

        setTeamWishes((prevTeam: TeamWithWishes) => {
            if (type === "CLOTHES") {
                return {
                    ...prevTeam,
                    clothesWishes: prevTeam.clothesWishes.filter((w: Wish) => w.id !== wish.id),
                };
            } else {
                return {
                    ...prevTeam,
                    thingWishes: prevTeam.thingWishes.filter((w: Wish) => w.id !== wish.id),
                };
            }
        });

        const newCart = [...cart, wish];
        onCartUpdate(newCart);
    };

    const handleAddLoanedToCart = (loanedWish: Wish) => {
        if (role === "ADMIN") {
            toast({
                variant: "destructive",
                title: "Admins kan inte låna ut önskningar",
                description:
                    "Du kan inte låna ut/lämna tillbaka önskningar när du är admin.",
                duration: 4000,
            });
            return;
        }

        setLoanedWishes((prevTeam: TeamWithWishes) => {
            if (type === "CLOTHES") {
                return {
                    ...prevTeam,
                    clothesWishes: prevTeam.clothesWishes.filter((w: Wish) => w.id !== loanedWish.id),
                };
            } else {
                return {
                    ...prevTeam,
                    thingWishes: prevTeam.thingWishes.filter((w: Wish) => w.id !== loanedWish.id),
                };
            }
        });

        const newCart = [...cart, loanedWish];
        onCartUpdate(newCart);
    };

    useEffect(() => {
        if (wishes) {
            const filteredWishes = wishes.filter((wish) =>
                wish.name.toLowerCase().includes(filterWishes.toLowerCase())
            );
            setFilteredWishes(filteredWishes);
        }
    }, [wishes, filterWishes])


    useEffect(() => {
        if (loanedWishes) {
            const filteredLoanedWishes = loanedWishes.filter((wish) =>
                wish.name.toLowerCase().includes(filterLoanedWishes.toLowerCase())
            );
            setFilteredLoanedWishes(filteredLoanedWishes);
        }
    }, [loanedWishes, filterLoanedWishes])

    const handleTransactionAllWishes = (wishes: Wish[]) => {
        const combined = [...wishes, ...cart];

        if (mode === 'rent') {
            setTeamWishes((prevTeamWishes: TeamWithWishes) => {
                if (type === "CLOTHES") {
                    return {
                        ...prevTeamWishes,
                        clothesWishes: []
                    };
                } else {
                    return {
                        ...prevTeamWishes,
                        thingWishes: []
                    };
                }
            });

        } else {
            setLoanedWishes((prevLoanedWishes: TeamWithWishes) => {
                if (type === "CLOTHES") {
                    return {
                        ...prevLoanedWishes,
                        clothesWishes: []
                    };
                } else {
                    return {
                        ...prevLoanedWishes,
                        thingWishes: []
                    };
                }
            });
        }

        setShoppingCart(combined);
        onOpenDialog();
    }

    if (!team) return (
        <div className="flex items-center justify-center min-h-[50vh]">
            <p className="text-center">Du måste välja ett lag för att kunna se önskningar.</p>
        </div>
    )

    return (
        <div className="mx-1">
            {mode === "rent" ? (
                <>
                    <div className="flex flex-col md:flex-row justify-between align-middle mb-4 gap-2">
                        <h2 className="text-lg font-bold">Önskningar att låna ut</h2>
                        <div className="md:flex gap-2">
                            <AddWishDialog defaultRows={1} type={type} team={team} setTeam={setTeamWishes} variant="default" />
                            {wishes.length > 0 && (
                                <Button className="w-full md:w-auto mb-2 md:mb-0" onClick={() => handleTransactionAllWishes(wishes)}>Låna ut alla önskningar</Button>
                            )}
                            <Input
                                name="filterWishes"
                                value={filterWishes}
                                className="w-full md:w-[250px] order-first md:order-last"
                                placeholder="Filtrera önskningar..."
                                onChange={(e) => {
                                    setFilterWishes(e.target.value);
                                }}
                            />
                        </div>
                    </div>
                    <div className="grid xl:grid-cols-6 md:grid-cols-4 gap-4 mb-4">
                        {role === "ADMIN" ? (
                            <p className="col-span-6 text-center">
                                Du är inloggad som admin. Du måste välja ett lag för att kunna se deras önskningar.
                            </p>
                        ) : (
                            !wishesReturned && (
                                <p className="col-span-6 text-center">
                                    Inga önskningar hittades för laget. Lägg till önskningar
                                    <Link className="ml-1 text-inherit text-lg hover:text-gray-600" to="/wishes">
                                        här
                                    </Link>.
                                </p>
                            ))}
                        {filteredWishes.map((wish, i) =>
                            <WishCard
                                key={i}
                                name={wish.name}
                                amount={wish.amount}
                                unit={wish.unit}
                                type={wish.type}
                                imagePath={wish.imagePath}
                                onAddToCart={() => handleAddToCart(wish)}
                            />
                        )}
                    </div>
                </>
            ) : (
                <>
                    <div className="flex flex-col md:flex-row justify-between align-middle mb-4 gap-2">
                        <h2 className="text-lg font-bold">Utlånade önskningar</h2>
                        <div className="md:flex gap-2">
                            {loanedWishes.length > 0 && (
                                <Button className="w-full md:w-auto mb-2 md:mb-0" onClick={() => handleTransactionAllWishes(loanedWishes)}>Ta tillbaka alla utlånade önskningar</Button>
                            )}
                            <Input
                                name="filterLoanedWishes"
                                className="w-full md:w-[250px] order-first md:order-last"
                                placeholder="Filtrera önskningar..."
                                value={filterLoanedWishes}
                                onChange={(e) => {
                                    setFilterLoanedWishes(e.target.value);
                                }}
                            />
                        </div>
                    </div>
                    <div className="grid xl:grid-cols-6 md:grid-cols-4 gap-4 mb-4">
                        {role === "ADMIN" ? (
                            <p className="col-span-6 text-center">
                                Du är inloggad som admin. Du måste välja ett lag för att kunna se deras önskningar.
                            </p>
                        ) : (
                            !wishesReturned && (
                                <p className="col-span-6 text-center">
                                    Laget har inte fått några önskningar än. Låna ut önskningar först.
                                </p>
                            ))
                        }
                        {filteredLoanedWishes.map((wish) => (
                            <WishCard
                                key={wish.id}
                                name={wish.name}
                                amount={wish.amount}
                                unit={wish.unit}
                                type={wish.type}
                                imagePath={wish.imagePath}
                                onAddToCart={() => handleAddLoanedToCart(wish)}
                            />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

export default WishesGrid;
