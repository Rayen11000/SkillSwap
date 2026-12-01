import { useState, useEffect } from "react";

// Loads one page of a list from the server and shows its loading, error and empty states, plus page buttons.
// load(page): promise of { items, total, page, pages }. Change `listKey` to start again from page 1.
// renderItem(item, reload): one <li>. Call reload() after changing something.
function PagedList({ listKey, load, renderItem, emptyText, label }) {
  const [position, setPosition] = useState({ key: listKey, page: 1, version: 0 });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // A new listKey means a different list: forget the old page.
  const page = position.key === listKey ? position.page : 1;

  useEffect(() => {
    let cancelled = false;
    setError("");
    load(page)
      .then((data) => {
        if (!cancelled) setResult({ key: listKey, data });
      })
      .catch((problem) => {
        if (!cancelled) setError(problem.message);
      });
    return () => {
      cancelled = true;
    };
  }, [listKey, page, position.version]);

  const goToPage = (next) => setPosition({ key: listKey, page: next, version: position.version });
  const reload = () => setPosition({ key: listKey, page, version: position.version + 1 });

  if (error) {
    return (
      <div className="rows__empty empty-state" role="alert">
        <p className="empty">{error}</p>
        <button type="button" className="btn btn--secondary" onClick={reload}>
          Try again
        </button>
      </div>
    );
  }
  if (!result || result.key !== listKey) {
    return <p className="empty rows__empty" role="status">Loading…</p>;
  }

  const { items, total, pages, page: shownPage } = result.data;
  if (items.length === 0) return <p className="empty rows__empty">{emptyText}</p>;

  return (
    <>
      <ul className="rows" aria-label={label}>{items.map((item) => renderItem(item, reload))}</ul>
      <div className="pager">
        <span className="label">{total} in total. Page {shownPage} of {pages}.</span>
        {pages > 1 && (
          <div className="btn-row">
            <button type="button" className="btn btn--secondary" disabled={shownPage <= 1} onClick={() => goToPage(shownPage - 1)}>
              Previous
            </button>
            <button type="button" className="btn btn--secondary" disabled={shownPage >= pages} onClick={() => goToPage(shownPage + 1)}>
              Next
            </button>
          </div>
        )}
      </div>
    </>
  );
}

export default PagedList;
