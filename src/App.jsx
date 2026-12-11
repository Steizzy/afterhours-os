import { useEffect, useRef } from "react";
import { mountPlanner } from "./plannerApp.js";

// React owns this stable boundary; the planner owns its interactive descendants.
export default function App() {
  const element = useRef(null);
  useEffect(() => mountPlanner(element.current), []);
  return <div id="afterhours-app" ref={element} />;
}
