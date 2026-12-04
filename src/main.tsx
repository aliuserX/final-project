import React from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import {RouterProvider} from "react-router-dom";
import {router} from "./app/routes.tsx";
import {LanguageProvider} from "./lib/LanguageContext.tsx";

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
      <LanguageProvider>
          <RouterProvider router={router} />
      </LanguageProvider>
  </React.StrictMode>,
)
