import LogOutButton from "./log-out-button"

export default function AccountPage() {
    return (
        <div className="flex flex-col gap-6 mx-auto max-w-3xl w-full px-6 pt-12 pb-16">
            <h1 className="text-5xl font-bold text-center">ACCOUNT</h1>
            
            <section aria-label="Sign out" className="rounded bg-surface px-6 py-4 flex justify-between shadow-md">
                <div className="">
                    <p className="">Sign out</p>
                    <p className="">You can sign back in anytime with Google.</p>
                </div>
                <LogOutButton/>
            </section>
        </div>
    )
}
