import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import NotFound from "./pages/NotFound";
import { marketingRoutes } from "./routes/marketingRoutes";
import { ScrollToTop } from "@/components/ScrollToTop";

// Loaded on demand so public pages do not download the signed-in screens. The marketing
// routes stay in the main bundle because the prerendered HTML is replaced on first mount.
const Auth = lazy(() => import("./pages/Auth"));
const ManageScripts = lazy(() => import("./pages/ManageScripts"));
const Practice = lazy(() => import("./pages/Practice"));
const ConversationEngineTest = lazy(() =>
  import("./components/ConversationEngineTest").then((m) => ({ default: m.ConversationEngineTest })),
);

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          <Suspense fallback={<div className="min-h-screen" role="status" aria-label="Loading" />}>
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
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
