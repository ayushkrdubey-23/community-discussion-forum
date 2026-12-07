'use client';

export default function Error({ reset }: { reset: () => void }) {
  return (
    <div className="flex h-screen flex-col items-center justify-center text-center">
      <h1 className="text-2xl font-bold">Something went wrong!</h1>
      <button onClick={reset} className="mt-4 px-6 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700">
        Try again
      </button>
    </div>
  );
}
