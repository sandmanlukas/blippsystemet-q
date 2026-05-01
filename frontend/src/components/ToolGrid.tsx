import { useState } from "react";
import SpecialToolCard from "./SpecialToolCard";
import ToolCard from "./ToolCard";
import { Tool, Wish, SpecialTool, AuthRole } from "@blipp/db";
import { SpecialToolsDialog } from "./Dialogs/SpecialToolsDialog";
import { TeamInventory } from "@/api";
import { toast } from "@/hooks/use-toast";
import { Input } from "./ui/input";

interface ToolGridProps {
  tools: Tool[];
  specialTools: SpecialTool[];
  cart: (Tool | Wish)[];
  rentedTools: TeamInventory[];
  mode: string;
  role: AuthRole;
  onCartUpdate: (cart: (Tool | Wish)[]) => void;
  setTools: (tools: Tool[]) => void;
  setRentedTools: (rentedTools: TeamInventory[]) => void;
}

const ToolGrid = ({
  tools,
  specialTools,
  cart,
  rentedTools,
  mode,
  role,
  onCartUpdate,
  setTools,
  setRentedTools,
}: ToolGridProps) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedSpecialTool, setSelectedSpecialTool] =
    useState<SpecialTool | null>(null);

  const [filterTools, setFilterTools] = useState<string>("");
  const [filterRentedTools, setFilterRentedTools] = useState<string>("");

  const handleSpecialToolCardClick = (specialTool: SpecialTool) => {
    setSelectedSpecialTool(specialTool);
    setDialogOpen(true);
  };

  const handleAddToCart = (tool: Tool) => {
    if (role === "ADMIN") {
      toast({
        variant: "destructive",
        title: "Admins kan inte låna ut verktyg.",
        description:
          "Du kan inte låna ut/lämna tillbaka verktyg när du är admin.",
        duration: 4000,
      });
      return;
    }

    const updatedTools = tools.map((t) =>
      t.name === tool.name ? { ...t, quantity: t.quantity - 1 } : t
    );

    setTools(updatedTools);
    const newCart = [...cart, tool];
    onCartUpdate(newCart);
  };

  const handleAddRentedToCart = (rentedTool: TeamInventory) => {
    if (role === "ADMIN") {
      toast({
        variant: "destructive",
        title: "Admins kan inte låna ut verktyg.",
        description:
          "Du kan inte låna ut/lämna tillbaka verktyg när du är admin.",
        duration: 4000,
      });
      return;
    }

    const updatedTools = rentedTools.map((t) =>
      t.tool.id === rentedTool.tool.id ? { ...t, quantity: t.quantity - 1 } : t
    );

    setRentedTools(updatedTools);
    const newCart = [...cart, rentedTool.tool];
    onCartUpdate(newCart);
  };

  const commonTools = tools.filter(
    (tool) => tool.commonTool && tool.specialToolId === null
  );
  const commonSpecialTools = specialTools.filter((tool) => tool.commonTool);
  const mergedCommonTools = [...commonTools, ...commonSpecialTools]
    .filter((tool) =>
      tool.name.toLowerCase().includes(filterTools.toLowerCase())
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  const nonCommonTools = tools
    .filter((tool) => !tool.commonTool && tool.specialToolId === null)
    .sort((a, b) => a.name.localeCompare(b.name));
  const nonCommonSpecialTools = specialTools.filter((tool) => !tool.commonTool);
  const mergedNonCommonTools = [...nonCommonTools, ...nonCommonSpecialTools]
    .filter((tool) =>
      tool.name.toLowerCase().includes(filterTools.toLowerCase())
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  const specialToolHash = specialTools.reduce((acc, specialTool) => {
    const matchingTools = tools.filter(
      (tool) => tool.specialToolId === specialTool.id
    );
    if (matchingTools.length > 0) {
      acc[specialTool.name] = matchingTools;
    }
    return acc;
  }, {} as Record<string, Tool[]>);

  const filteredRentedTools = rentedTools.filter((rentedTool) =>
    rentedTool.tool.name.toLowerCase().includes(filterRentedTools.toLowerCase())
  );

  const isTool = (item: Tool | SpecialTool): item is Tool => {
    return "quantity" in item;
  };

  return (
    <div className="mx-1">
      {mode === "rent" ? (
        <>
          <div className="flex flex-col md:flex-row justify-between align-middle mb-4 gap-2">
            <h2 className="text-lg font-bold order-last md:order-first">Vanliga verktyg</h2>
            <Input
              name="filterTools"
              value={filterTools}
              className="w-full md:w-[250px] order-first md:order-last"
              placeholder="Filtrera verktyg..."
              onChange={(e) => {
                setFilterTools(e.target.value);
              }}
            />
          </div>
          <div className="grid xl:grid-cols-6 md:grid-cols-4 gap-4 mb-4">
            {mergedCommonTools.length === 0 && (
              <p className="col-span-6 text-center">Inga verktyg hittades</p>
            )}
            {mergedCommonTools.map((tool, i) =>
              isTool(tool) ? (
                <ToolCard
                  key={i}
                  name={tool.name}
                  quantity={tool.quantity}
                  countTowardsAllowedQuantity={tool.countTowardsAllowedQuantity}
                  displayQuantity={true}
                  imagePath={tool.imagePath}
                  onAddToCart={() => handleAddToCart(tool)}
                />
              ) : (
                specialToolHash[tool.name] && (
                  <SpecialToolCard
                    key={i}
                    name={tool.name}
                    onCardClick={() => handleSpecialToolCardClick(tool)}
                    quantity={specialToolHash[tool.name].length}
                    tools={specialToolHash[tool.name]}
                  />
                )
              )
            )}
          </div>
          <div className="flex flex-row justify-between align-middle mb-4 gap-2">
            <h2 className="text-lg font-bold">Alla verktyg</h2>
          </div>
          <div className="grid xl:grid-cols-6 md:grid-cols-4 gap-4 mb-2">
            {mergedNonCommonTools.length === 0 && (
              <p className="col-span-6 text-center">Inga verktyg hittades</p>
            )}
            {mergedNonCommonTools.map((tool, i) =>
              isTool(tool) ? (
                <ToolCard
                  key={i}
                  name={tool.name}
                  quantity={tool.quantity}
                  countTowardsAllowedQuantity={tool.countTowardsAllowedQuantity}
                  displayQuantity={true}
                  imagePath={tool.imagePath}
                  onAddToCart={() => handleAddToCart(tool)}
                />
              ) : (
                specialToolHash[tool.name] && (
                  <SpecialToolCard
                    key={i}
                    name={tool.name}
                    onCardClick={() => handleSpecialToolCardClick(tool)}
                    quantity={specialToolHash[tool.name].length}
                    tools={specialToolHash[tool.name]}
                  />
                )
              )
            )}
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-row justify-between align-middle mb-4 gap-2">
            <h2 className="text-lg font-bold">Lånade verktyg</h2>
            <Input
              name="filterRentedTools"
              className="w-[250px]"
              placeholder="Filtrera verktyg..."
              value={filterRentedTools}
              onChange={(e) => {
                setFilterRentedTools(e.target.value);
              }}
            />
          </div>{" "}
          <div className="grid xl:grid-cols-6 md:grid-cols-4 gap-4 mb-4">
            {filteredRentedTools.length === 0 && (
              <p className="col-span-6 text-center">Inga verktyg hittades</p>
            )}
            {filteredRentedTools.map((rentedTool) => (
              <ToolCard
                key={rentedTool.id}
                name={rentedTool.tool.name}
                quantity={rentedTool.quantity}
                countTowardsAllowedQuantity={
                  rentedTool.tool.countTowardsAllowedQuantity
                }
                displayQuantity={true}
                imagePath={rentedTool.tool.imagePath}
                onAddToCart={() => handleAddRentedToCart(rentedTool)}
              />
            ))}
          </div>
        </>
      )}
      {selectedSpecialTool && (
        <SpecialToolsDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          specialTool={selectedSpecialTool}
          tools={specialToolHash[selectedSpecialTool.name]}
          onAddToCart={handleAddToCart}
        />
      )}
    </div>
  );
};

export default ToolGrid;
