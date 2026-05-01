import useAuthUser from "react-auth-kit/hooks/useAuthUser";

import { Auth } from "@blipp/db";

import AdminTeamInventoryPage from "@/components/AdminTeamInventory";
import TeamInventoryDashboard from "@/components/TeamInventory";

export default function TeamInventoryPage() {
    const user = useAuthUser<Auth>();

    const role = user?.role;

    return (
        <>
            {role === 'ADMIN' ? (
                <AdminTeamInventoryPage />
            ) : (
                <TeamInventoryDashboard />
            )
            }
        </>
    );
}
