import { ReactNode } from "react";
import { AppSidebar } from "./AppSidebar";
import { AppHeader } from "./AppHeader";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-background font-poppins">
      <div className="flex flex-col min-w-0">
        <AppHeader />
        <main className="flex-1 p-6 pb-28 overflow-auto">
          <div className="mx-auto w-full max-w-[1400px]">{children}</div>
        </main>
      </div>
      <AppSidebar />
    </div>
  );
}
