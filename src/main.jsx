import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import FeedbackProvider from "./features/feedback/FeedbackProvider.jsx";
import App, { appRoutes } from "./app/App.jsx";
import { CustomersProvider } from "./features/customers/context/CustomersContext.jsx";
import { AuthProvider } from "./features/auth/context/AuthContext.jsx";
import { ThemeProvider } from "./features/theme/ThemeContext.jsx";

import "./styles/global.css";
import "./styles/layout.css";
import "./styles/interactions.css";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/plus-jakarta-sans";
import "./styles/cellbank-ui.css";

const router = createBrowserRouter([{
    path: "/",
    children: appRoutes,
    element: (
        <AuthProvider>
            <CustomersProvider>
                <App />
            </CustomersProvider>
        </AuthProvider>
    ),
}]);

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <ThemeProvider>
            <FeedbackProvider>
                <RouterProvider router={router} />
            </FeedbackProvider>
        </ThemeProvider>
    </StrictMode>
);
