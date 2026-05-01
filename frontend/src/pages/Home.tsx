import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'

import ModeChooser from '@/components/ModeChooser'
import ToolGrid from '@/components/ToolGrid'
import ShoppingCart from '@/components/ShoppingCart'
import SkeletonToolGrid from '@/components/SkeletonToolGrid'
import SelectUser from '@/components/SelectUser'
import SelectTeam from '@/components/SelectTeam'
import { SelectedTeam } from '@/components/SelectedTeam'
import { ConfirmTransactionDialog } from '@/components/Dialogs/ConfirmTransactionDialog'
import { Button } from '@/components/ui/button'

import useAuthHeader from 'react-auth-kit/hooks/useAuthHeader'
import useIsAuthenticated from 'react-auth-kit/hooks/useIsAuthenticated'
import useAuthUser from 'react-auth-kit/hooks/useAuthUser'

import { fetchSpecialToolsFromDB, fetchTeamInventoryFromDB, fetchToolsFromDB, getWishesFromTeam, TeamInventory, TeamWithWishes } from '@/api'

import type { Auth, Tool, SpecialTool, Wish } from '@blipp/db'
import { useUser } from '@/contexts/UserContext'
import { useAuthMode } from '@/contexts/AuthModeContext'
import { toast } from '@/hooks/use-toast'
import useMediaQuery from '@/hooks/useMediaQuery';

import { TiShoppingCart } from "react-icons/ti";
import WishesGrid from '@/components/WishesGrid'


export default function Home() {
  const authHeader = useAuthHeader();
  const isAuthenticated = useIsAuthenticated()
  const authenticatedUser = useAuthUser<Auth>()
  const { authMode } = useAuthMode();

  const [shoppingCart, setShoppingCart] = useState<(Tool | Wish)[]>([])
  const [groupedCart, setGroupedCart] = useState<Record<string, { item: Tool | Wish; count: number | string }>>({})
  const [tools, setTools] = useState<Tool[]>([])
  const [rentedTools, setRentedTools] = useState<TeamInventory[]>([])
  const [specialTools, setSpecialTools] = useState<SpecialTool[]>([])
  const [teamWishes, setTeamWishes] = useState<TeamWithWishes>({ thingWishes: [], clothesWishes: [] })
  const [loanedWishes, setLoanedWishes] = useState<TeamWithWishes>({ thingWishes: [], clothesWishes: [] })
  const [loading, setLoading] = useState<boolean>(true)
  const { currentUser, currentRenter, setCurrentUser, setCurrentRenter } = useUser();
  const [mode, setMode] = useState<string>('rent')
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false);
  const [totalItems, setTotalItems] = useState(0);
  const isMobile = useMediaQuery('(max-width: 768px)');

  const [thingWishesReturned, setThingWishesReturned] = useState<boolean>(false);
  const [clothesWishesReturned, setClothesWishesReturned] = useState<boolean>(false);

  const role = authenticatedUser?.role;

  const navigate = useNavigate();
  const rawToken = authHeader?.replace('Bearer ', '')
  const webSocketURL = `${import.meta.env.VITE_WEBSOCKET_URL}?token=${rawToken}`;
  let returnPossible = false;


  useEffect(() => {
    const socket = new WebSocket(webSocketURL);

    socket.onopen = () => {
      console.log('WebSocket connected');
    };

    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);

      if (message.type === 'UPDATE_TOOL') {
        const updatedTool = message.data;
        setTools((prevTools) =>
          prevTools.map((tool) =>
            tool.id === updatedTool.id ? { ...tool, quantity: updatedTool.quantity } : tool
          )
        );
      } else if (message.type === 'UPDATE_WISHES') {
        const teamWishes = message.data;
        const teamWishesToGiveOut = {
          ...teamWishes,
          clothesWishes: teamWishes.clothesWishes.filter((w: Wish) => !w.givenOut),
          thingWishes: teamWishes.thingWishes.filter((w: Wish) => !w.givenOut),
        }
        setTeamWishes(teamWishesToGiveOut)

        const loanedTeamWishes = {
          ...teamWishes,
          clothesWishes: teamWishes.clothesWishes.filter((w: Wish) => w.givenOut),
          thingWishes: teamWishes.thingWishes.filter((w: Wish) => w.givenOut),
        }
        setLoanedWishes(loanedTeamWishes)
      }
    };

    socket.onclose = () => {
      console.log('WebSocket disconnected');
    };

    return () => {
      socket.close();
    };
  }, [webSocketURL]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
      return;
    };

    if (!currentUser && authMode === 'CCC' && role !== 'ADMIN') {
      navigate('/');
      return;
    }


    const fetchItems = async () => {
      try {
        if (!authHeader) return;

        const tools = await fetchToolsFromDB({ jwtToken: authHeader })
        setTools(tools)
        const specialTools = await fetchSpecialToolsFromDB({ jwtToken: authHeader })
        setSpecialTools(specialTools)

        if (currentRenter) {
          const rentedTools = await fetchTeamInventoryFromDB({ jwtToken: authHeader, id: currentRenter.team.id })
          setRentedTools(rentedTools)

          const teamWishes = await getWishesFromTeam({ jwtToken: authHeader, id: currentRenter.team.id })

          if (teamWishes.thingWishes.length > 0) {
            setThingWishesReturned(true);
          }

          if (teamWishes.clothesWishes.length > 0) {
            setClothesWishesReturned(true);
          }

          const teamWishesToGiveOut = {
            ...teamWishes,
            clothesWishes: teamWishes.clothesWishes.filter((w) => !w.givenOut),
            thingWishes: teamWishes.thingWishes.filter((w) => !w.givenOut),
          }
          setTeamWishes(teamWishesToGiveOut)

          const loanedTeamWishes = {
            ...teamWishes,
            clothesWishes: teamWishes.clothesWishes.filter((w) => w.givenOut),
            thingWishes: teamWishes.thingWishes.filter((w) => w.givenOut),
          }
          setLoanedWishes(loanedTeamWishes)

        }
      } catch (error) {
        console.error('Error fetching tools:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchItems()
  }, [currentRenter, currentUser, authHeader, isAuthenticated, navigate, role])

  useEffect(() => {
    const groupedCart = shoppingCart.reduce(
      (acc: Record<string, { item: Tool | Wish; count: number | string }>, item: Tool | Wish) => {
        if ("amount" in item && "type" in item) {
          acc[item.id] = { item, count: item.amount };
        } else {
          if (acc[item.name]) {
            acc[item.name].count = (acc[item.name].count as number) + 1;
          } else {
            acc[item.name] = { item, count: 1 };
          }
        }
        return acc;
      },
      {} as Record<string, { item: Tool | Wish; count: number | string }>
    );

    const totalItems = (Object.values(groupedCart) as Array<{ item: Tool | Wish; count: number | string }>).reduce((acc, group) => {
      return "amount" in group.item && "type" in group.item ? acc + 1 : acc + (group.count as number);
    }, 0);

    setTotalItems(totalItems);
    setGroupedCart(groupedCart);
  }, [shoppingCart]);

  const handleCartUpdate = (cart: (Tool | Wish)[]) => {
    if (role === 'ADMIN') {
      toast({
        variant: "destructive",
        title: "Admins kan inte låna ut verktyg.",
        description: "Du kan inte låna ut/lämna tillbaka verktyg när du är admin.",
        duration: 4000,
      })
      return;
    }

    setShoppingCart(cart)
  }

  const handleCartDelete = (item: Tool | Wish) => {
    const updatedCart = [...shoppingCart];
    const index = updatedCart.findIndex((cartItem) => cartItem.id === item.id);
    if (index !== -1) {
      updatedCart.splice(index, 1);
      setShoppingCart(updatedCart);
    }
  }

  const handleOpenDialog = () => {
    setConfirmDialogOpen(true);
  }

  if (!currentUser && authMode === 'CCC' && role !== 'ADMIN') {
    return <SelectUser setUser={setCurrentUser} authHeader={authHeader} />
  }

  if (!currentRenter && role !== 'ADMIN') {
    return <SelectTeam authMode={authMode} setRentedTools={setRentedTools} setRenter={setCurrentRenter} authHeader={authHeader} />
  }

  if (authMode === 'CCC' && rentedTools.length > 0) {
    returnPossible = true;
  } else if (authMode === 'GARDVAR' && loanedWishes.thingWishes.length > 0) {
    returnPossible = true;
  } else if (authMode === 'KLADCHEF' && loanedWishes.clothesWishes.length > 0) {
    returnPossible = true;
  }

  return (
    <div className='flex w-full'>
      <div className={`${shoppingCart.length > 0 ? 'lg:w-3/4' : 'w-full'} h-[calc(100vh-64px)] overflow-y-auto hover:scrollbar-thumb-gray-500`}>
        <div className='sticky top-0 bg-white z-10 mb-2 dark:bg-background'>
          {currentRenter && <SelectedTeam renter={currentRenter} mode={mode} setCurrentRenter={setCurrentRenter} />}
          <ModeChooser
            mode={mode}
            returnPossible={returnPossible}
            tools={tools}
            rentedTools={rentedTools}
            groupedCart={groupedCart}
            wishes={teamWishes}
            loanedWishes={loanedWishes}
            setMode={setMode}
            setShoppingCart={setShoppingCart}
            setTools={setTools}
            setRentedTools={setRentedTools}
            setTeamWishes={setTeamWishes}
            setLoanedWishes={setLoanedWishes} />
        </div>
        {authMode === 'CCC' && (
          loading ? <SkeletonToolGrid /> : (role && <ToolGrid mode={mode} role={role} rentedTools={rentedTools} tools={tools} specialTools={specialTools} cart={shoppingCart} onCartUpdate={handleCartUpdate} setTools={setTools} setRentedTools={setRentedTools} />)
        )}
        <>
          {authMode === 'GARDVAR' && (
            loading ? <SkeletonToolGrid /> : (
              <WishesGrid
                type='THING'
                wishes={teamWishes.thingWishes}
                cart={shoppingCart}
                loanedWishes={loanedWishes.thingWishes}
                mode={mode}
                role={role}
                wishesReturned={thingWishesReturned}
                team={currentRenter?.team}
                onCartUpdate={handleCartUpdate}
                setTeamWishes={setTeamWishes}
                setLoanedWishes={setLoanedWishes}
                onOpenDialog={handleOpenDialog}
                setShoppingCart={setShoppingCart}
              />
            )
          )}
          {authMode === 'KLADCHEF' && (
            loading ? <SkeletonToolGrid /> : (
              <WishesGrid
                type='CLOTHES'
                wishes={teamWishes.clothesWishes}
                cart={shoppingCart}
                loanedWishes={loanedWishes.clothesWishes}
                mode={mode}
                role={role}
                wishesReturned={clothesWishesReturned}
                team={currentRenter?.team}
                onCartUpdate={handleCartUpdate}
                setTeamWishes={setTeamWishes}
                setLoanedWishes={setLoanedWishes}
                onOpenDialog={handleOpenDialog}
                setShoppingCart={setShoppingCart}
              />
            )
          )}
        </>
        {currentRenter && (
          <ConfirmTransactionDialog
            mode={mode}
            teamName={currentRenter.team.name}
            open={confirmDialogOpen}
            onOpenChange={setConfirmDialogOpen}
            groupedCart={groupedCart}
            renter={currentRenter}
            setShoppingCart={setShoppingCart}
            setRentedTools={setRentedTools}
            setMode={setMode}
            setCurrentRenter={setCurrentRenter}
          />
        )}
      </div>
      {!isMobile && shoppingCart.length > 0 && currentRenter && (
        <ShoppingCart
          groupedCart={groupedCart}
          renter={currentRenter}
          mode={mode}
          totalItems={totalItems}
          onDelete={handleCartDelete}
          setTools={setTools}
          setTeamWishes={setTeamWishes}
          setLoanedWishes={setLoanedWishes}
          setRentedTools={setRentedTools}
          onOpenDialog={handleOpenDialog}
        />
      )}

      {isMobile && (
        <>
          {!cartOpen && totalItems > 0 && (
            <Button
              onClick={() => setCartOpen((prev) => !prev)}
              className="fixed bottom-4 right-4 z-50 text-white p-3 rounded-full shadow-lg"
            >
              <span className="text-sm flex items-center">Öppna kundvagn <TiShoppingCart className="ml-2 h-4 w-4" /></span>
              <span className="absolute top-0 right-0 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center transform translate-x-1/3 -translate-y-1/3">
                {totalItems}
              </span>
            </Button>
          )}
          {totalItems > 0 && (
            <div
              className={`fixed inset-0 bg-gray-50 z-40 transform transition-transform duration-300 ${cartOpen ? 'translate-y-0' : 'translate-y-full'}`}
            >
              <div className="absolute top-4 right-4">
                <Button onClick={() => setCartOpen(false)} className="text-xl p-1 h-6 w-6">
                  &times;
                </Button>
              </div>
              <ShoppingCart
                groupedCart={groupedCart}
                totalItems={totalItems}
                renter={currentRenter}
                mode={mode}
                onDelete={handleCartDelete}
                setTools={setTools}
                setTeamWishes={setTeamWishes}
                setLoanedWishes={setLoanedWishes}
                setRentedTools={setRentedTools}
                onOpenDialog={handleOpenDialog}
              />
            </div>
          )}
        </>
      )}
    </div>
  )
}
