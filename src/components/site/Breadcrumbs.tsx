import NewTabLink from "@/components/site/NewTabLink";
import { ChevronRight } from "lucide-react";

/** Visible breadcrumb trail. Pages build it from the same list as their BreadcrumbList schema. */
export const Breadcrumbs = ({ items }: { items: Array<{ name: string; path: string }> }) => (
  <nav aria-label="Breadcrumb" className="mb-6">
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-600">
      {items.map((item, i) => {
        const last = i === items.length - 1;
        return (
          <li key={item.path} className="flex items-center gap-x-2">
            {last ? (
              <span aria-current="page" className="text-gray-700">
                {item.name}
              </span>
            ) : (
              <NewTabLink to={item.path} className="inline-block py-1 underline-offset-2 hover:text-gray-900 hover:underline">
                {item.name}
              </NewTabLink>
            )}
            {!last && <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  </nav>
);

export default Breadcrumbs;
