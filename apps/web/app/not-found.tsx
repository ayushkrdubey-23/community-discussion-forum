export default function NotFound() {
  return (
    <div className="flex h-screen flex-col items-center justify-center text-center">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <a href="/" className="mt-4 px-6 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700">
        Go home
      </a>
    </div>
  );
}
