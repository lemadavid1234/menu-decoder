import { ExplanationResponse } from "@/types/menu"
import SpecialCard from "./special-card";
import SpecialsSkeleton from "./specials-skeleton";
import MenuPoller from "./menu-poller";
import Link from "next/link"
import { getServerAuthHeaders } from "@/lib/supabase/server";


export default async function ExplainedSpecials({ id, count }: { id: string, count: number }) {

    // await new Promise((resolve) => setTimeout(resolve, 5000))
    const authHeaders = await getServerAuthHeaders();

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/menus/${id}/explanation`, {
        method: 'POST',
        headers: authHeaders
    })

    //handles real errors like a 404 or a 500
    if (!res.ok) {
        throw new Error("error with HTTP request to POST /api/menus/{id}/explanation endpoint");
    }

    const menu: ExplanationResponse = await res.json();

    if (menu.status === "processing") {
        return (
            <>
                <SpecialsSkeleton count={count} />
                <MenuPoller id={id} />
            </>
        )
    } else if (menu.status === "failed") {
        return (
            <div className="flex flex-col items-center mt-10 gap-4">
                <p className="text-3xl">Whoops!</p>
                <p className="text-center">Error message: {menu.error_message}</p>
                <Link href="/" className="text-white bg-burgundy py-2 px-4 rounded">Back to Home</Link>
            </div>
        )
    } else {
        return (
            <div className="w-full max-w-5xl py-4">
                <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {menu.specials.map((s) => (
                        <SpecialCard key={s.position} special={s} />
                    ))}
                </ul>
            </div>
        )
    }
}