import { Outlet } from "react-router-dom"
import { ScanSearch } from "lucide-react"
import { Toaster } from "@/components/ui/sonner"

export default function Layout() {
    return (
        <div className="min-h-screen bg-background font-sans text-foreground">
            <header className="border-b sticky top-0 z-50 bg-background/80 backdrop-blur-md">
                <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <ScanSearch className="h-6 w-6 text-primary" />
                        <h1 className="font-bold text-xl tracking-tight">Vibe Check & Surgery</h1>
                    </div>
                    <div className="text-sm text-muted-foreground">
                        Gemini Powered
                    </div>
                </div>
            </header>
            <main className="max-w-4xl mx-auto px-4 py-8">
                <Outlet />
            </main>
            <Toaster />
        </div>
    )
}
