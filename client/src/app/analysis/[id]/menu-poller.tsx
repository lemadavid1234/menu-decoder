"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { SavedMenu } from "@/types/menu"
import { getClientAuthHeaders } from "@/lib/supabase/client"

export default function MenuPoller({ id }: { id : string } ) {

    const router = useRouter()

    useEffect(() => {
        const intervalID = setInterval(async () => {
            
            console.log(`polling menu ${id}`)
            try {
                const authHeaders = await getClientAuthHeaders();

                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/menus/${id}`, {
                    headers: authHeaders
                })
                if (!res.ok) return //backend hiccup: try again next tick

                const menu: SavedMenu = await res.json();

                if (menu.status === "completed" || menu.status === "failed") {
                    clearInterval(intervalID) //stop before refreshing, so it only happens once
                    router.refresh() //server re-renders: cards or the failed view
                }
                //else "processing" do nothing the next tick checks again
            } catch {
                //network error (backend down): keep polling
            }

        }, 3000)

        return () => clearInterval(intervalID);
    }, [id, router])


    return null
}