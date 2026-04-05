import { createRoot } from "react-dom/client";

import "../../src/styles.css";
import { DashboardApp } from "../../src/components/dashboard-app";

createRoot(document.getElementById("root")!).render(<DashboardApp />);
