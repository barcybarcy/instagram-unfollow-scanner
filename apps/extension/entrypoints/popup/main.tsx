import { createRoot } from "react-dom/client";

import "../../src/styles.css";
import { PopupApp } from "../../src/components/popup-app";

createRoot(document.getElementById("root")!).render(<PopupApp />);
