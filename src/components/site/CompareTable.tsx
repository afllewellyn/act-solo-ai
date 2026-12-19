import type { ReactNode } from "react";
import NewTabLink from "@/components/site/NewTabLink";
import { NOT_STATED, actsolo, rowLabels, rowOrder, type Cell, type Competitor } from "@/content/compare";
import { trackCompareCtaClicked } from "@/lib/marketingEvents";

/**
 * A link that opens the vendor's page in a new tab. `context` names the tool for screen readers
 * when the same link text repeats down a row, for example five "App Store listing" links.
 */
const External = ({ href, children, context }: { href: string; children: ReactNode; context?: string }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="underline underline-offset-2 hover:text-gray-900"
  >
    {children}
    <span className="sr-only">{`${context ? ` for ${context}` : ""} (opens in a new tab)`}</span>
  </a>
);

const sourceLabel = (tool: Competitor, url: string) => tool.sources.find((s) => s.url === url)?.label ?? url;

const ToolCell = ({ tool, cell, showSource }: { tool: Competitor; cell: Cell; showSource: boolean }) => {
  if (cell === NOT_STATED) return <span className="text-gray-600">{NOT_STATED}</span>;
  if (!showSource) return <p>{cell.value}</p>;
  return (
    <>
      <p>{cell.value}</p>
      <p className="mt-1 text-xs text-gray-600">
        Source: <External href={cell.sourceUrl}>{sourceLabel(tool, cell.sourceUrl)}</External>
        {cell.alsoSourceUrl && (
          <>
            {" and "}
            <External href={cell.alsoSourceUrl}>{sourceLabel(tool, cell.alsoSourceUrl)}</External>
          </>
        )}
      </p>
    </>
  );
};

type Props = {
  tools: Competitor[];
  /** Spoken description of the table for screen readers. */
  caption: string;
  /** Path of the page showing the table, sent with click events. */
  page: string;
  /** Link each tool's name to its own comparison page (the hub does this). */
  linkNames?: boolean;
  /**
   * Show a "Source:" link under every cell (the default). The hub turns this off and adds one
   * "Sources" row instead; each head-to-head page keeps the per-cell links.
   */
  cellSources?: boolean;
};

// The first column stays in view while the rest scrolls, so it is narrower on a phone to leave
// room for the answers. `scroll-pl-*` on the scroll area matches its width, so a link focused by
// keyboard scrolls into the visible part of the table instead of sliding under that column.
const stickyHead =
  "sticky left-0 z-20 w-28 min-w-[7rem] bg-gray-100 p-3 text-sm font-semibold text-gray-900 sm:w-36 sm:min-w-[9rem] sm:p-4";
const stickyRow =
  "sticky left-0 z-10 w-28 min-w-[7rem] border-r border-gray-100 bg-white p-3 text-sm font-semibold text-gray-900 sm:w-36 sm:min-w-[9rem] sm:p-4";

/**
 * ActSolo against one or more tools, one row per question. The first column stays in view
 * while the table scrolls sideways on a narrow screen; the scroll area can be reached by keyboard.
 * The scroll area is `relative` so the screen-reader-only text inside links scrolls with it
 * instead of widening the whole page.
 */
export const CompareTable = ({ tools, caption, page, linkNames = false, cellSources = true }: Props) => {
  const wide = tools.length > 1;
  const column = wide ? "min-w-[10.5rem]" : "min-w-[12rem]";
  return (
    <div
      role="region"
      aria-labelledby="compare-table-caption"
      tabIndex={0}
      className="relative scroll-pl-28 scroll-pr-24 overflow-x-auto border-y border-gray-200 bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 sm:scroll-pl-36 sm:rounded-2xl sm:border"
    >
      <table className={`w-full text-left ${wide ? "min-w-[1152px]" : "min-w-[640px]"}`}>
        <caption id="compare-table-caption" className="sr-only">
          {caption}
        </caption>
        <thead className="bg-gray-100">
          <tr>
            <th scope="col" className={stickyHead}>
              Question
            </th>
            <th scope="col" className={`${column} p-4 text-sm font-semibold text-gray-900`}>
              ActSolo.AI
            </th>
            {tools.map((tool) => (
              <th key={tool.slug} scope="col" className={`${column} p-4 text-sm font-semibold text-gray-900`}>
                {linkNames ? (
                  <NewTabLink
                    to={tool.path}
                    className="inline-block py-1 underline underline-offset-2 hover:text-gray-600"
                    onClick={() => trackCompareCtaClicked("table_tool_link", tool.path, page)}
                  >
                    {tool.name}
                  </NewTabLink>
                ) : (
                  tool.name
                )}
                {tool.kind === "human" && (
                  <span className="mt-0.5 block text-xs font-normal text-gray-600">Live human readers</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rowOrder.map((row) => {
            const own = actsolo[row];
            return (
              <tr key={row} className="border-t border-gray-200 align-top">
                <th scope="row" className={stickyRow}>
                  {rowLabels[row]}
                </th>
                <td className="bg-[#FFFDF9] p-4 text-sm text-gray-800">
                  <p>{own.value}</p>
                  {own.href && own.linkText && (
                    <p className="mt-1 text-xs text-gray-600">
                      <NewTabLink to={own.href} className="underline underline-offset-2 hover:text-gray-900">
                        {own.linkText}
                      </NewTabLink>
                    </p>
                  )}
                </td>
                {tools.map((tool) => (
                  <td key={tool.slug} className="p-4 text-sm text-gray-700">
                    <ToolCell tool={tool} cell={tool.rows[row]} showSource={cellSources} />
                  </td>
                ))}
              </tr>
            );
          })}
          {!cellSources && (
            <tr className="border-t border-gray-200 align-top">
              <th scope="row" className={stickyRow}>
                Sources
              </th>
              <td className="bg-[#FFFDF9] p-4 text-sm text-gray-700">
                <NewTabLink to="/help" className="underline underline-offset-2 hover:text-gray-900">
                  Help center
                </NewTabLink>
              </td>
              {tools.map((tool) => (
                <td key={tool.slug} className="p-4 text-sm text-gray-700">
                  <ul className="space-y-1">
                    {tool.sources.slice(0, 2).map((s) => (
                      <li key={s.url}>
                        <External href={s.url} context={tool.name}>
                          {s.label}
                        </External>
                      </li>
                    ))}
                    <li>
                      <NewTabLink
                        to={tool.path}
                        className="underline underline-offset-2 hover:text-gray-900"
                        onClick={() => trackCompareCtaClicked("table_sources_link", tool.path, page)}
                      >
                        Every source<span className="sr-only">{` for ${tool.name}`}</span>
                      </NewTabLink>
                    </li>
                  </ul>
                </td>
              ))}
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export { External };
export default CompareTable;
