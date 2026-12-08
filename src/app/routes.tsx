import { createBrowserRouter } from 'react-router-dom';
import HomePage from '../pages/homepage/Homepage';
import App from "./App.tsx";
import TeamListPage from "../pages/team-list-page/TeamListPage.tsx";
import ResumePage from "../pages/resume-page/ResumePage.tsx";
import BlogPage from "../pages/blog-page/BlogPage.tsx";
import FullNoteBlogPage from "../pages/full-note-blog-page/FullNoteBlogPage.tsx";
import ProjectListPage from "../pages/project-list-page/ProjectListPage.tsx";
import ProjectDetailPage from "../pages/project-detail-page/ProjectDetailPage.tsx";
import NotFoundPageComponent from "../components/not-found-page-component/NotFoundPageComponent.tsx";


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
            {
                path: "/blog",
                element: <BlogPage />,
            },
            {
                path: "/blog/:blogSlug",
                element: <FullNoteBlogPage />,
            },
            {
                path: "/projectList",
                element: <ProjectListPage />,
            },
            {
                path: "/projectList/:projectSlug",
                element: <ProjectDetailPage />,
            },
            {
                path: "*",
                element: <NotFoundPageComponent />,
            },
        ]
    },
]);
