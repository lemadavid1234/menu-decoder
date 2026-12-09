import { SavedMenu } from "@/types/menu";
import ExplainedSpecials from "./explained-specials"
import SpecialsSkeleton from "./specials-skeleton";
import { Suspense } from "react";
import { notFound } from "next/navigation"
import { getServerAuthHeaders } from "@/lib/supabase/server";

//server component only runs once, so no useState to "refresh" page
export default async function AnalysisPage({ params } : { params: Promise<{id: string}>}) {

    // await params
    const { id } = await params

    if (!id) return; //routes `params` values are types as 'string', 'string[]', or undefined

    const authHeaders = await getServerAuthHeaders();
    // await GET
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/menus/${id}`, {
        headers: authHeaders
    })

    //invalid id parameter leads to Next.js not-found UI
    if (res.status === 404) notFound();

    if (!res.ok) {
        throw new Error(`Issue calling GET on /api/menus/${id} with status: ${res.status}`);
    }
    
    const menu: SavedMenu = await res.json();

    const count = menu.specials.length;




    //return JSX
    return (
        <>
            {/* <h1 className="text-lg text-center">Analysis page</h1> */}
            <div className='flex flex-col items-center p-4'>

                <div className="text-center">
                    <h1 className="text-3xl lg:text-5xl font-bold">{"THIS WEEK'S SPECIALS"}</h1>
                    <p className="text-sm text-muted">Week of {menu.day} · {menu.specials.length} specials</p>
                    <p className="text-sm text-muted">
                        <span className="lg:hidden">Tap</span>
                        <span className="hidden lg:inline">Click</span>
                        {" "}a card for allergens, wine pairings and more.
                    </p>
                </div>


                {/* when only want SpecialsSkeleton Block */}
                {/* <SpecialsSkeleton count={menu.specials.length}/> */}

                <Suspense fallback={<SpecialsSkeleton count={count}/>}>
                    <ExplainedSpecials id={id} count={count}/>
                </Suspense>



            </div>
        </>
    )
}