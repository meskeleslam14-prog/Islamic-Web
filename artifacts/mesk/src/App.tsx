import { useEffect } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

// Layout & Pages
import { Layout } from "@/components/Layout";
import Home from "@/pages/Home";
import Quran from "@/pages/Quran";
import Surah from "@/pages/Surah";
import Azkar from "@/pages/Azkar";
import Tasbeeh from "@/pages/Tasbeeh";
import Calendar from "@/pages/Calendar";
import Dua from "@/pages/Dua";
import Qibla from "@/pages/Qibla";
import Asma from "@/pages/Asma";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/quran" component={Quran} />
        <Route path="/quran/:id" component={Surah} />
        <Route path="/azkar" component={Azkar} />
        <Route path="/tasbeeh" component={Tasbeeh} />
        <Route path="/calendar" component={Calendar} />
        <Route path="/dua" component={Dua} />
        <Route path="/qibla" component={Qibla} />
        <Route path="/asma" component={Asma} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  useEffect(() => {
    // Enforce RTL direction and Arabic language for the entire app
    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'ar';
    document.documentElement.classList.add("dark"); // Force dark theme
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
