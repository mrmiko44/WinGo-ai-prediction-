import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";

export default function Landing() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold text-primary">WinGo AI</div>
          {!isAuthenticated && (
            <Button onClick={() => (window.location.href = getLoginUrl())}>
              Get Started
            </Button>
          )}
        </div>
      </nav>

      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold text-foreground mb-6">AI-Powered WinGo Predictions</h1>
          <p className="text-xl text-muted-foreground mb-8">Dual AI models with 65-75% accuracy</p>
          <Button onClick={() => (window.location.href = getLoginUrl())} size="lg">
            Start Free Trial
          </Button>
        </div>
      </section>

      <footer className="bg-background border-t border-border py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>Copyright 2026 WinGo AI</p>
        </div>
      </footer>
    </div>
  );
}
