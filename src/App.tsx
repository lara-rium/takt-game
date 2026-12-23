// Root application component rendering a blank full-viewport canvas ready for parallel work.
export function App() {
  // Full-screen semantic landmark; h-screen and w-screen lock the canvas to the viewport.
  return <main className="h-screen w-screen" />;
}
