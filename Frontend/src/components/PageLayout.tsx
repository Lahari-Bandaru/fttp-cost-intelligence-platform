import { AppHeader } from "@/components/AppHeader";

export function PageLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background grid-bg">
      <AppHeader />
      <main className="max-w-[1600px] mx-auto p-6">
        {children}
      </main>
    </div>
  );
}
