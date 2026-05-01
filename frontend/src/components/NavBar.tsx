import { Link, NavLink, useNavigate } from "react-router"

import { IoIosLogOut, IoMdStats, IoMdClose } from "react-icons/io";

import { IoList } from "react-icons/io5";
import { GoTools } from "react-icons/go";
import { GiPresent } from "react-icons/gi";
import { RiTeamLine, RiAdminLine } from "react-icons/ri";

import { AiOutlineUserAdd } from "react-icons/ai";
import { MdOutlineQrCode2, MdOutlineInventory } from "react-icons/md";


import useIsAuthenticated from "react-auth-kit/hooks/useIsAuthenticated";
import useSignOut from 'react-auth-kit/hooks/useSignOut'
import useAuthUser from 'react-auth-kit/hooks/useAuthUser';

import type { Auth, User } from '@blipp/db'
import { useState } from "react";
import { Button } from "./ui/button";
import { useUser } from "@/contexts/UserContext";
import { useToast } from "@/hooks/use-toast";
import { useAuthMode, AuthMode } from "@/contexts/AuthModeContext";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { authRoleToString } from "@/lib/utils";
import { ThemeToggle } from "./ui/ThemeToggle";

const NavBrand = () => (
    <Link className="text-inherit text-lg font-semibold hover:text-gray-600 dark:text-foreground dark:hover:text-primary" to="/">
        Blippsystemet
    </Link>
);

interface NavProps {
    isAuthenticated: boolean;
    currentUser: User | null;
    role: string | undefined;
    dropdownVisible: boolean;
    authMode: AuthMode;
    toggleDropdown: () => void;
    handleLogout: (logoutType: string) => void;
    handleSignOut: () => void;
    handleAuthModeChange: (mode: string) => void;
}

const DesktopNav = ({
    isAuthenticated,
    currentUser,
    role,
    dropdownVisible,
    authMode,
    toggleDropdown,
    handleLogout,
    handleSignOut,
    handleAuthModeChange,
}: NavProps) => {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <>
            <button onClick={() => setMenuOpen(true)}>
                <IoList size={35} className="hover:text-gray-600 dark:hover:text-neutral-200 transition-colors hover:-rotate-12" />
            </button>
            {menuOpen && (
                <div
                    className="fixed inset-0 bg-black opacity-50 z-40"
                    onClick={() => setMenuOpen(false)}
                />
            )}

            <div className={`fixed top-0 right-0 h-full w-60 bg-white dark:bg-background shadow-lg transform transition-transform duration-300 z-50 ${menuOpen ? 'translate-x-0' : 'translate-x-full'} flex flex-col`}>
                <div className="p-4 flex justify-between items-center border-b dark:border-border">
                    <span className="font-semibold dark:text-foreground">Menu</span>
                    <button onClick={() => setMenuOpen(false)}>
                        <IoMdClose size={35} className="text-gray-600 hover:text-gray-600 dark:text-muted-foreground dark:hover:text-foreground" />
                    </button>
                </div>
                <div className="p-4 space-y-4 flex-grow overflow-y-auto">
                    {isAuthenticated && (
                        <>
                            <div className="block md:hidden">
                                <ModeChooser authMode={authMode} setAuthMode={handleAuthModeChange} />
                            </div>
                            <NavLink
                                to="/team-inventory"
                                title="Inventarie"
                                className="block text-inherit text-lg hover:text-gray-600 dark:text-foreground dark:hover:text-primary"
                                onClick={() => setMenuOpen(false)}
                            >
                                <MdOutlineInventory
                                    size={35}
                                    className="hover:text-gray-600 transition-colors hover:-rotate-12 inline-block mr-2 dark:text-muted-foreground dark:hover:text-foreground"
                                />
                                Inventarie
                            </NavLink>
                            {role && ['GARDVAR', 'KLADCHEF', 'ADMIN'].includes(role) && (
                                <NavLink
                                    to="/wishes"
                                    title="Önskningar"
                                    className="block text-inherit text-lg hover:text-gray-600 dark:text-foreground dark:hover:text-primary"
                                    onClick={() => setMenuOpen(false)}
                                >
                                    <GiPresent
                                        size={35}
                                        className="hover:text-gray-600 transition-colors hover:-rotate-12 inline-block mr-2 dark:text-muted-foreground dark:hover:text-foreground"
                                    />
                                    Önskningar
                                </NavLink>
                            )}
                            {role === "ADMIN" && (
                                <>
                                    <NavLink
                                        to="/statistics"
                                        title="Statistik"
                                        className="block text-inherit text-lg hover:text-gray-600 dark:text-foreground dark:hover:text-primary"
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        <IoMdStats
                                            size={35}
                                            className="hover:text-gray-600 transition-colors hover:-rotate-12 inline-block mr-2 dark:text-muted-foreground dark:hover:text-foreground"
                                        />
                                        Statistik
                                    </NavLink>
                                    <NavLink
                                        to="/qr-codes"
                                        title="Generera QR-koder"
                                        className="block text-inherit text-lg hover:text-gray-600 dark:text-foreground dark:hover:text-primary"
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        <MdOutlineQrCode2
                                            size={35}
                                            className="hover:text-gray-600 transition-colors hover:-rotate-12 inline-block mr-2 dark:text-muted-foreground dark:hover:text-foreground"
                                        />
                                        QR-koder
                                    </NavLink>
                                    <NavLink
                                        to="/teams"
                                        title="Lag"
                                        className="block text-inherit text-lg hover:text-gray-600 dark:text-foreground dark:hover:text-primary"
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        <RiTeamLine
                                            size={35}
                                            className="hover:text-gray-600 transition-colors hover:-rotate-12 inline-block mr-2 dark:text-muted-foreground dark:hover:text-foreground"
                                        />
                                        Lag
                                    </NavLink>
                                    <NavLink
                                        to="/users"
                                        title="Användare"
                                        className="block text-inherit text-lg hover:text-gray-600 dark:text-foreground dark:hover:text-primary"
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        <AiOutlineUserAdd
                                            size={35}
                                            className="hover:text-gray-600 transition-colors hover:-rotate-12 inline-block mr-2 dark:text-muted-foreground dark:hover:text-foreground"
                                        />
                                        Användare
                                    </NavLink>
                                    <NavLink
                                        to="/tools"
                                        title="Verktyg"
                                        className="block text-inherit text-lg hover:text-gray-600 dark:text-foreground dark:hover:text-primary"
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        <GoTools
                                            size={35}
                                            className="hover:text-gray-600 transition-colors hover:-rotate-12 inline-block mr-2 dark:text-muted-foreground dark:hover:text-foreground"
                                        />
                                        Verktyg
                                    </NavLink>
                                    <NavLink
                                        to="/admin"
                                        title="Adminsida"
                                        className="block text-inherit text-lg hover:text-gray-600 dark:text-foreground dark:hover:text-primary"
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        <RiAdminLine
                                            size={35}
                                            className="hover:text-gray-600 transition-colors hover:-rotate-12 inline-block mr-2 dark:text-muted-foreground dark:hover:text-foreground"
                                        />
                                        Adminsida
                                    </NavLink>
                                </>
                            )}
                        </>
                    )}
                </div>

                {/* Logout section fixed to bottom */}
                {isAuthenticated && (
                    <div className="p-4 border-t mt-auto dark:border-slate-700">
                        <div className="flex items-center justify-between mb-4">
                            <ThemeToggle />
                        </div>
                        <div className="relative">
                            {currentUser ? (
                                <>
                                    <button onClick={toggleDropdown} className="w-full text-lg text-left flex items-center">
                                        <IoIosLogOut
                                            size={35}
                                            title="Logga ut"
                                            className="hover:text-gray-600 transition-colors hover:-rotate-12 cursor-pointer inline-block mr-2"
                                        />
                                        Logga ut
                                    </button>
                                    {dropdownVisible && (
                                        <LogoutDropdown
                                            handleLogout={handleLogout}
                                            handleSignOut={handleSignOut}
                                            currentUser={currentUser}
                                            toggleDropdown={toggleDropdown}
                                        />
                                    )}
                                </>
                            ) : (
                                <button onClick={handleSignOut} className="w-full text-lg text-left flex items-center">
                                    <IoIosLogOut
                                        size={35}
                                        title="Logga ut"
                                        className="hover:text-gray-600 transition-colors hover:-rotate-12 cursor-pointer inline-block mr-2"
                                    />
                                    Logga ut
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

interface LogoutDropdownProps {
    currentUser: User | null;
    toggleDropdown: () => void;
    handleLogout: (logoutType: string) => void;
    handleSignOut: () => void;
}

const LogoutDropdown = ({
    handleLogout,
}: LogoutDropdownProps) => (
    <div className="absolute bottom-full right-0 bg-white dark:bg-background border rounded shadow-lg space-y-1 dark:border-border">
        <Button
            onClick={() => handleLogout("CC")}
            className="block w-full text-sm dark:bg-secondary dark:hover:bg-accent"
        >
            Byt CC
        </Button>
        <Button
            onClick={() => handleLogout("Blippsystemet")}
            className="block text-sm dark:bg-secondary dark:hover:bg-accent"
        >
            Logga ut från Blippsystemet
        </Button>
    </div>
);

interface ModeChooserProps {
    authMode: AuthMode;
    setAuthMode: (mode: string) => void;
}

const ModeChooser = ({ authMode, setAuthMode }: ModeChooserProps) => {
    return (
        <Select onValueChange={setAuthMode}>
            <SelectTrigger className="w-[180px]">
                <SelectValue placeholder={authRoleToString[authMode as string]} />
            </SelectTrigger>
            <SelectContent>
                <SelectGroup>
                    {Object.entries(authRoleToString)
                        .filter(([key]) => key !== 'ADMIN')
                        .map(([key, value]) => (
                            <SelectItem key={key} value={key}>{value}</SelectItem>
                        ))}
                </SelectGroup>
            </SelectContent>
        </Select>
    )
}

const NavBar = () => {
    const isAuthenticated = useIsAuthenticated()
    const { authMode, setAuthMode } = useAuthMode();
    const user = useAuthUser<Auth>()
    const { currentUser, setCurrentUser, setCurrentRenter } = useUser();
    const navigate = useNavigate();
    const signOut = useSignOut();
    const { toast } = useToast();

    const [dropdownVisible, setDropdownVisible] = useState(false);

    const role = user?.role;

    if (!isAuthenticated) return null

    const toggleDropdown = () => setDropdownVisible(!dropdownVisible);

    const handleLogout = (logoutType: string) => {
        if (logoutType === 'Blippsystemet') {
            handleSignOut();
        } else if (logoutType === 'CC' && currentUser) {
            localStorage.removeItem('currentUser');
            setCurrentUser(null);
            localStorage.removeItem('currentRenter');
            setCurrentRenter(null);
            toast({
                variant: "default",
                title: "Du har loggats ut!",
                description: "Du har loggats ut som CC.",
                duration: 4000,
            })
        }
        setDropdownVisible(false);
    }

    const handleSignOut = () => {
        localStorage.removeItem('currentUser');
        setCurrentUser(null);
        localStorage.removeItem('currentRenter');
        setCurrentRenter(null);
        localStorage.removeItem('authMode');
        setAuthMode(null);
        signOut();
        navigate('/login');
    }

    const handleAuthModeChange = (mode: string) => {
        setAuthMode(mode);
        localStorage.setItem('authMode', JSON.stringify(mode));
    }

    return (
        <nav className="w-full sticky top-0 bg-white dark:bg-background z-20">
            <div className="flex h-16 items-center justify-between px-4">
                <div className="md:flex md:justify-between gap-2">
                    <NavBrand />
                    <div className="hidden md:block">
                        <ModeChooser authMode={authMode} setAuthMode={handleAuthModeChange} />
                    </div>
                </div>
                <div className="flex items-center">
                    {currentUser && <p className="cursor-default mr-2 dark:text-foreground">{currentUser.name}</p>}
                    <DesktopNav
                        isAuthenticated={isAuthenticated}
                        currentUser={currentUser}
                        role={role}
                        dropdownVisible={dropdownVisible}
                        authMode={authMode}
                        toggleDropdown={toggleDropdown}
                        handleLogout={handleLogout}
                        handleSignOut={handleSignOut}
                        handleAuthModeChange={handleAuthModeChange}
                    />
                </div>
            </div>
        </nav>
    )
}

export default NavBar
