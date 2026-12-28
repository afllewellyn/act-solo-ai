import { AUTHOR } from "@/lib/schema";

/** Visible byline for the comparison pages. Opens in a new tab like their other links. */
const AuthorByline = () => (
  <p className="-mt-3 mb-6 text-sm text-gray-600">
    By{" "}
    <a
      href={AUTHOR.url}
      target="_blank"
      rel="noopener noreferrer author"
      className="underline underline-offset-2 hover:text-gray-900"
    >
      {AUTHOR.name}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
    , maker of ActSolo.AI
  </p>
);

export default AuthorByline;
