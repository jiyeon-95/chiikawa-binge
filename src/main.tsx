// StyleX 가 만든 CSS 는 앱의 CSS 파일에 합쳐진다. CSS 파일이 하나도 없으면 StyleX 스타일이 페이지에 연결되지 않는다
import "./global.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./App";

const root = document.getElementById("root");
if (!root) {
  throw new Error("#root 요소가 없습니다.");
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
