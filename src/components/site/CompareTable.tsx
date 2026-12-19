import NewTabLink from "@/components/site/NewTabLink";
import { NOT_STATED, actsolo, rowLabels, rowOrder, type Cell, type Competitor } from "@/content/compare";
import { trackCompareCtaClicked } from "@/lib/marketingEvents";

const ToolCell = ({ cell }: { cell: Cell }) =>
  cell === NOT_STATED ? <span className="text-gray-600">{NOT_STATED}</span> : <p>{cell.value}</p>;

type Props = {
  tools: Competitor[];
  /** Spoken description of the table for screen readers. */
  caption: string;
  /** Path of the page showing the table, sent with click events. */
  page: string;
  /** Link each tool's name to its own comparison page (the hub does this). */
  linkNames?: boolean;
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
export const CompareTable = ({ tools, caption, page, linkNames = false }: Props) => {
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
                </td>
                {tools.map((tool) => (
                  <td key={tool.slug} className="p-4 text-sm text-gray-700">
                    <ToolCell cell={tool.rows[row]} />
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default CompareTable;
