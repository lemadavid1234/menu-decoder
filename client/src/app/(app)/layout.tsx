import Header from "./header";


export default function AppLayout({ children }: LayoutProps<"/">) {
    return (
        <>
            <Header />
            {children}
        </>
    );
}