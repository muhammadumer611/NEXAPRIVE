"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div className="surface page"><header className="page-head"><h1>This page did not load</h1><p className="finding">The content could not be read just now. Try again in a moment.</p><p className="actions"><button className="primary" onClick={reset}>Try again</button><a href="/">Go to the home page</a></p></header></div>;
}
