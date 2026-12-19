import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { NOT_STATED, actsolo, rowLabels, rowOrder, type Cell, type Competitor } from "@/content/compare";
import { trackCompareCtaClicked } from "@/lib/marketingEvents";

const External = ({ href, children }: { href: string; children: ReactNode }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="underline underline-offset-2 hover:text-gray-900"
  >
    {children}
    <span className="sr-only"> (opens in a new tab)</span>
  </a>
);

const sourceLabel = (tool: Competitor, url: string) => tool.sources.find((s) => s.url === url)?.label ?? url;

const ToolCell = ({ tool, cell, showSource }: { tool: Competitor; cell: Cell; showSource: boolean }) => {
  if (cell === NOT_STATED) return <span className="text-gray-500">{NOT_STATED}</span>;
  if (!showSource) return <p>{cell.value}</p>;
  return (
    <>
      <p>{cell.value}</p>
      <p className="mt-1 text-xs text-gray-500">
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

/**
 * ActSolo against one or more tools, one row per question. The first column stays in view
 * while the table scrolls sideways on a narrow screen; the scroll area can be reached by keyboard.
 */
export const CompareTable = ({ tools, caption, page, linkNames = false, cellSources = true }: Props) => (
  <div
    role="region"
    aria-labelledby="compare-table-caption"
    tabIndex={0}
    className="overflow-x-auto rounded-2xl border border-gray-200 bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
  >
    <table className={`w-full text-left ${tools.length > 1 ? "min-w-[1180px]" : "min-w-[640px]"}`}>
      <caption id="compare-table-caption" className="sr-only">
        {caption}
      </caption>
      <thead className="bg-gray-100">
        <tr>
          <th scope="col" className="sticky left-0 z-20 w-36 min-w-[9rem] bg-gray-100 p-4 text-sm font-semibold text-gray-900">
            Question
          </th>
          <th scope="col" className="min-w-[12rem] p-4 text-sm font-semibold text-gray-900">
            ActSolo.AI
          </th>
          {tools.map((tool) => (
            <th key={tool.slug} scope="col" className="min-w-[12rem] p-4 text-sm font-semibold text-gray-900">
              {linkNames ? (
                <Link
                  to={tool.path}
                  className="underline underline-offset-2 hover:text-gray-600"
                  onClick={() => trackCompareCtaClicked("table_tool_link", tool.path, page)}
                >
                  {tool.name}
                </Link>
              ) : (
                tool.name
              )}
              {tool.kind === "human" && (
                <span className="mt-0.5 block text-xs font-normal text-gray-500">Live human readers</span>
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
              <th
                scope="row"
                className="sticky left-0 z-10 w-36 min-w-[9rem] border-r border-gray-100 bg-white p-4 text-sm font-semibold text-gray-900"
              >
                {rowLabels[row]}
              </th>
              <td className="bg-[#FFFDF9] p-4 text-sm text-gray-800">
                <p>{own.value}</p>
                {own.href && own.linkText && (
                  <p className="mt-1 text-xs text-gray-500">
                    <Link to={own.href} className="underline underline-offset-2 hover:text-gray-900">
                      {own.linkText}
                    </Link>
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
            <th
              scope="row"
              className="sticky left-0 z-10 w-36 min-w-[9rem] border-r border-gray-100 bg-white p-4 text-sm font-semibold text-gray-900"
            >
              Sources
            </th>
            <td className="bg-[#FFFDF9] p-4 text-sm text-gray-700">
              <Link to="/help" className="underline underline-offset-2 hover:text-gray-900">
                Help center
              </Link>
            </td>
            {tools.map((tool) => (
              <td key={tool.slug} className="p-4 text-sm text-gray-700">
                <ul className="space-y-1">
                  {tool.sources.slice(0, 2).map((s) => (
                    <li key={s.url}>
                      <External href={s.url}>{s.label}</External>
                    </li>
                  ))}
                  <li>
                    <Link
                      to={tool.path}
                      className="underline underline-offset-2 hover:text-gray-900"
                      onClick={() => trackCompareCtaClicked("table_sources_link", tool.path, page)}
                    >
                      Every source
                    </Link>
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

export { External };
export default CompareTable;
