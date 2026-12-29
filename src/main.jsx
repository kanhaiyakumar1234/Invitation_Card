import React from "react";
import { createRoot } from "react-dom/client";
import Invitation from "./Invitation.jsx";
import Admin from "./admin/Admin.jsx";
import "./styles.css";

// /admin -> admin panel, /<name> -> that invitation, / -> the "demo" invitation
const path = window.location.pathname.replace(/^\/+|\/+$/g, "").toLowerCase();

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {path === "admin" ? <Admin /> : <Invitation slug={path || "demo"} />}
  </React.StrictMode>
);
