import React from "react";
import ReactDOM from "react-dom/client";
import { BrandingProvider } from "@medi-care/ui";
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrandingProvider portalLabel="reception-portal">
      <App />
    </BrandingProvider>
  </React.StrictMode>
);
