import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
// DQMS global theme (banking design system)
import "./styles/dqms-theme.css";
// Import all design system CSS files
import "./styles/background.css";
import "./styles/theme.css";
import "./styles/dashboard.css";
import "./styles/navbar-auth.css";
import "./styles/components.css";
import "./styles/index.css";
import "./styles/integration.css";
// Admin global styles (top navigation for admin pages)
import "./styles/admin.css";
// Legacy styles
import "./styles/admin-variables.css";
import "./components/common/common.css";
// Last-resort overrides (ensure button backgrounds show by default)
import "./styles/overrides/buttons-override.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
