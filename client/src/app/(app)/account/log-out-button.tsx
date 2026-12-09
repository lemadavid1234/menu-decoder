"use client"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useState } from "react";

export default function LogOutButton() {

    const router = useRouter();
    const supabase = createClient();

    const [isRedirecting, setIsRedirecting] = useState(false);


    const handleLogOut = async () => {

        setIsRedirecting(true);

        const { error } = await supabase.auth.signOut();

        if (error) {
            setIsRedirecting(false);
            console.error(error);
            return;
        }

        //replace history so that the Back button doesn't return to a protected page
        router.replace("/login");

        router.refresh();

        setIsRedirecting(false);
    }


    return (

        <button onClick={handleLogOut} disabled={isRedirecting} className="flex shrink-0 items-center gap-2 border px-5">Sign Out</button>

    )
}
