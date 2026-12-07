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

        <button onClick={handleLogOut} disabled={isRedirecting}>Sign Out</button>

    )
}
