"use client";

import { useEffect } from "react";

export default function ErrorBoundary({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error("Project Page Error:", error);
  }, [error]);

  return (
    <div className="py-12 px-4 max-w-7xl mx-auto text-center">
      <h2 className="text-4xl font-bold mb-4">Something Went Wrong</h2>
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
        <p className="text-yellow-800 text-lg mb-4">
          We couldn't load the projects data. This could be due to a network issue or server error.
        </p>
        <button
          onClick={reset}
          className="px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 transition-colors"
        >
          Try Again
        </button>
      </div>
      <p className="text-gray-600 text-sm">
        Error: {error.message}
      </p>
    </div>
  );
}