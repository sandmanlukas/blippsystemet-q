import { TeamInventoryGroupedWithWishes } from "@/api";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WishInventoryTable } from "./WishInventoryTable";
import { ToolInventoryTable } from "./ToolInventoryTable";

interface AllTeamsInventoryTabGroupProps {
    inventory: TeamInventoryGroupedWithWishes;
    showKladvarStuff: boolean;
}

const AllTeamsInventoryTabGroup: React.FC<AllTeamsInventoryTabGroupProps> = ({ inventory, showKladvarStuff = true }) => {

    return (
        <>
            {Object.entries(inventory).map(([teamName, data]) => (
                (data.clothesWishes.length > 0 || data.thingWishes.length > 0 || data.tools.length > 0) && (
                    <div key={teamName}>
                        <h2 className="mb-2 font-bold">{teamName}</h2>
                        <Tabs defaultValue="tools" className="mx-1">
                            <TabsList>
                                <TabsTrigger value="tools">Verktyg</TabsTrigger>
                                {showKladvarStuff && (
                                    <>
                                        <TabsTrigger value="things">Prylar</TabsTrigger>
                                        <TabsTrigger value="clothes">Kläder</TabsTrigger>
                                    </>
                                )}
                            </TabsList>
                            <TabsContent value="tools">
                                <ToolInventoryTable inventory={data.tools} />
                            </TabsContent>
                            {showKladvarStuff && (
                                <>
                                    <TabsContent value="things">
                                        <WishInventoryTable type={"THING"} inventory={data.thingWishes} />
                                    </TabsContent>
                                    <TabsContent value="clothes">
                                        <WishInventoryTable type={"CLOTHES"} inventory={data.clothesWishes} />
                                    </TabsContent>
                                </>
                            )}
                        </Tabs>
                    </div>
                )
            ))}
        </>
    );
}

export default AllTeamsInventoryTabGroup;
