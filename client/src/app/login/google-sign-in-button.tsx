"use client"
import { createClient } from "@/lib/supabase/client"
import { useState } from "react"

export default function GoogleSignInButton() {

    const [isRedirecting, setIsRedirecting] = useState<boolean>(false)
        
    const handleClick = async () => {
        
        setIsRedirecting(true)

        const supabase = createClient()

        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${window.location.origin}/auth/callback`
            }
        })

        if (error) {
            console.error(error)
            setIsRedirecting(false)
        }
    }

    return (
        <button onClick={handleClick} disabled={isRedirecting} className="cursor-pointer self-center focus-visible:outline-burgundy rounded-full disabled:opacity-60 disabled:cursor-not-allowed">
            <img src="/google-signin-light-pill.svg" alt="Sign in with Google"/>
        </button>
    )

}