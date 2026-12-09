import React from "react";
import ReactDOM from "react-dom/client";

// The four typefaces ship with the site instead of loading from Google, so the
// title never flashes in Georgia first and nothing is fetched from a third party.
import "@fontsource/limelight/400.css";
import "@fontsource/archivo-black/400.css";
import "@fontsource/dm-mono/400.css";
import "@fontsource/dm-mono/500.css";
import "@fontsource/newsreader/400.css";
import "@fontsource/newsreader/400-italic.css";
import "@fontsource/newsreader/600.css";

import "./index.css";
import App from "./App.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
