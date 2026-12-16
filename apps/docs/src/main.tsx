/**
 * @file main.tsx
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Mount the Axiom UI documentation consumer.
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@ujnzxw/axiom-css/styles.css";
import "@ujnzxw/axiom-charts/styles.css";
import "@ujnzxw/axiom-markdown/styles.css";
import "@ujnzxw/axiom-workbench/styles.css";
import "./docs.css";
import { App } from "./App.js";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
