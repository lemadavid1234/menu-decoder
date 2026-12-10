import GoogleSignInButton from "./google-sign-in-button"

function SignInCard() {
    return (
        <section className="flex flex-col justify-center text-center gap-5 px-9 py-10 max-w-md w-full bg-surface rounded-xl shadow">
            <div className="flex flex-col gap-2">
                <h1 className="text-4xl font-bold tracking-wide">WELCOME</h1>
                <p className="text-muted">Sign in to see this week&apos;s specials</p>
            </div>
            <GoogleSignInButton />
            <p className="text-sm text-muted">New here? Continuing with Google creates your account.</p>
        </section>
    )
}

function Terms({ className = ""}) {
    return (
        <p className={`text-center text-xs text-muted ${className}`}>
            By continuing, you agree to the <a href="/terms" className="text-burgundy underline">Terms</a> and{" "}
            <a href="/privacy" className="text-burgundy underline">Privacy Policy</a>.
        </p>
    )
}

function Steps({ numberClass = "text-burgundy" }) {
    return (
        <ol className="flex flex-col gap-4 text-base md:text-lg px-4 md:px-0">
            <li className="flex items-baseline gap-4">
                <span className={`text-sm tracking-widest ${numberClass}`}>01</span>
                Snap a photo of the specials sheet
            </li>
            <li className="flex items-baseline gap-4">
                <span className={`text-sm tracking-widest ${numberClass}`}>02</span>
                Fix anything the scan got wrong
            </li>
            <li className="flex items-baseline gap-4">
                <span className={`text-sm tracking-widest ${numberClass}`}>03</span>
                Learn each dish: allergens, pronunciation, and wine pairings
            </li>
        </ol>
    )
}

function Logo({ className = "" }) {
    return (
        <div className={`flex flex-col gap-1.5 leading-none ${className}`}>
            <p className="font-vibes text-6xl">Menu Decoder</p>
            <p className="text-sm tracking-widest">SPECIALS</p>
        </div>
    )
}


export default function LogInPage() {

    return (
        <main className="flex flex-col flex-1">
            {/* Phone: one column */}
            <div className="flex flex-col items-center flex-1 gap-8 px-4 pt-24 pb-14 bg-canvas md:hidden">
                <Logo className="text-center text-burgundy" />
                <p className="max-w-md text-center text-muted">Know every special before your shift starts.</p>
                <SignInCard />
                <Steps />
                {/* <Terms className="mt-auto"/> */}
            </div>

            {/* Laptop: split screen */}
            <div className="hidden flex-1 md:grid md:grid-cols-2">
                <div className="flex flex-col justify-center items-center bg-burgundy px-12 py-16 text-white">

                    <div className="flex flex-col max-w-md gap-10">

                        <Logo />
                        <p className="text-3xl font-semibold leading-snug">Know every special before your shift starts.</p>

                        <Steps numberClass="text-white" />
                    </div>
                </div>

                <div className="flex flex-col gap-6 justify-center items-center bg-canvas px-4 py-16">
                    <SignInCard />
                    {/* <Terms /> */}
                </div>
            </div>
        </main>

    )
}