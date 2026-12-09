import React from "react";
import ReactDOM from "react-dom/client";

// One typeface, shipped with the site. Nothing is fetched from a font service,
// and one variable file covers every weight and the condensed display width.
import "@fontsource-variable/bricolage-grotesque/standard.css";

import "./index.css";
import App from "./App.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
