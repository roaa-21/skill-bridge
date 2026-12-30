import { useState } from "react";

const PAGE_SIZE = 10;

// Splits a full list into pages, for endpoints that return everything at once.
export default function usePages(list) {
  const [wanted, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const page = Math.min(wanted, totalPages); // the last page can disappear after a delete
  return { items: list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), page, totalPages, setPage };
}
