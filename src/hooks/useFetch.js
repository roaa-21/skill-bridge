import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "../utils/apiError.js";

// Loads data when the page opens and again whenever `key` changes.
export default function useFetch(load, key = "") {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState({ request: null, data: null, error: "" });
  const request = `${version}:${key}`;

  useEffect(() => {
    let active = true;
    load().then(
      (data) => active && setState({ request, data, error: "" }),
      (error) => active && setState({ request, data: null, error: errorMessage(error) })
    );
    // A reply to an older request must not replace a newer one.
    return () => { active = false; };
    // `load` is a new function on every render; `key` says when it really changed.
  }, [request]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const setData = useCallback((update) => setState((s) => ({ ...s, data: update(s.data) })), []);

  const loading = state.request !== request;
  return {
    data: loading ? null : state.data,
    error: loading ? "" : state.error,
    loading,
    reload,
    setData,
  };
}
