import { createBrowserRouter } from 'react-router-dom';
import HomePage from '../pages/homepage/Homepage';
import App from "./App.tsx";
import TeamListPage from "../pages/team-list-page/TeamListPage.tsx";
import ResumePage from "../pages/resume-page/ResumePage.tsx";


export const router = createBrowserRouter([
    {
        path: "/",
        element: <App />,
        children: [
            {
                index: true,
                element: <HomePage />,
            },
            {
                path: '/teamList',
                element: <TeamListPage />,
            },
            {
                path: "teamList/:memberSlug",
                element: <ResumePage />,
            },
        ]
    },
]);
