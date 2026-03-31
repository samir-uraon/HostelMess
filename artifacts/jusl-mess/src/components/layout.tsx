import { Link, useLocation } from "wouter";
import { Bell, ChefHat, LogOut, Menu, X } from "lucide-react";
import { useGetNotifications } from "@workspace/api-client-react";
import { Button } from "./ui/button";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";

export function Layout({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const { data: notifications = [] } = useGetNotifications();
  
  // Unread count could just be total notifications if we don't track read state, 
  // but let's just show total count or a red dot if > 0
  const notifCount = notifications.length;

  const NavLinks = () => (
    <>
      <Link href="/">
        <span className={`px-4 py-2 rounded-md font-medium transition-colors ${location === "/" ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"}`}>
          Dashboard
        </span>
      </Link>
      <Link href="/rate">
        <span className={`px-4 py-2 rounded-md font-medium transition-colors ${location === "/rate" ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"}`}>
          Rate Meals
        </span>
      </Link>
      <Link href="/convener-portal">
        <span className={`px-4 py-2 rounded-md font-medium transition-colors ${location === "/convener-portal" ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"}`}>
          Convener Portal
        </span>
      </Link>
    </>
  );

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background selection:bg-secondary/30">
      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary text-primary-foreground p-2 rounded-lg">
              <ChefHat className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight tracking-tight text-primary">JUSL</h1>
              <p className="text-xs text-muted-foreground font-medium leading-none">Boys Hostel Mess</p>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            <NavLinks />
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/notifications">
              <Button variant="ghost" size="icon" className="relative text-foreground">
                <Bell className="h-5 w-5" />
                {notifCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive" />
                )}
              </Button>
            </Link>

            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <nav className="flex flex-col gap-4 mt-8">
                  <NavLinks />
                  <Link href="/admin">
                    <span className={`px-4 py-2 rounded-md font-medium transition-colors ${location === "/admin" ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"}`}>
                      Admin Panel
                    </span>
                  </Link>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main className={`flex-1 ${className}`}>
        {children}
      </main>

      <footer className="py-6 border-t border-border mt-auto">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Jatiya University of Science and Technology. All rights reserved.</p>
          <div className="mt-2 flex justify-center gap-4">
            <Link href="/admin" className="hover:text-primary transition-colors">Admin Access</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
