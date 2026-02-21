import { createRoot } from "react-dom/client";
import App from "./App";
import { ErrorBoundary } from "./components/ErrorBoundary";
import "./index.css";

// Register Firestore seeder on window for console access
import './utils/seedFirestore';

console.log("Main script executing...");

const rootElement = document.getElementById("root");
if (!rootElement) {
  console.error("Root element not found!");
  throw new Error("Root element not found");
}

console.log("Root found, creating root...");
const root = createRoot(rootElement);

console.log("Rendering App...");
try {
  root.render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
  console.log("Render called successfully.");
} catch (e) {
  console.error("Error during render call:", e);
}
