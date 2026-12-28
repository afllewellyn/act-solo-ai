import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  // The host serves the home page's HTML with a 200 for unknown addresses, so tell crawlers
  // that render the page not to index it and not to treat it as a copy of the home page.
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Page not found – ActSolo.AI";
    const removed = Array.from(
      document.head.querySelectorAll('link[rel="canonical"], meta[name="robots"], script[type="application/ld+json"]'),
    );
    removed.forEach((el) => el.remove());
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);
    return () => {
      document.title = previousTitle;
      robots.remove();
      removed.forEach((el) => document.head.appendChild(el));
    };
  }, []);

  return (
    <main className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4 text-foreground">404</h1>
        <p className="text-xl text-muted-foreground mb-4">Oops! Page not found</p>
        <a href="/" className="text-primary hover:underline underline">
          Return to Home
        </a>
      </div>
    </main>
  );
};

export default NotFound;
