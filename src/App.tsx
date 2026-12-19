import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import Auth from "./pages/Auth";
import ManageScripts from "./pages/ManageScripts";
import Practice from "./pages/Practice";
import NotFound from "./pages/NotFound";
import { marketingRoutes } from "./routes/marketingRoutes";
import { ScrollToTop } from "@/components/ScrollToTop";
import { ConversationEngineTest } from "./components/ConversationEngineTest";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            {marketingRoutes.map((r) => (
              <Route key={r.path} path={r.path} element={r.element} />
            ))}
            <Route path="/login" element={<Auth />} />
            <Route path="/manage-scripts" element={<ManageScripts />} />
            <Route path="/practice/:scriptId" element={<Practice />} />
            <Route path="/test-engine" element={<ConversationEngineTest />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
