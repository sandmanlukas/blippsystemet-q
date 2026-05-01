import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'

import { Toaster } from "@/components/ui/toaster"

import './index.css'
import router from './router'
import AuthProvider from 'react-auth-kit/AuthProvider'
import createStore from 'react-auth-kit/createStore'
import { UserProvider } from './contexts/UserContext'
import { AuthModeProvider } from './contexts/AuthModeContext'
import { ThemeProvider } from './contexts/ThemeContext'

const store = createStore({
  authName: '_auth',
  authType: 'cookie',
  cookieDomain: window.location.hostname,
  cookieSecure: false,
});

function Root() {

  return (
    <StrictMode>
      <ThemeProvider>
        <Toaster />
        <AuthProvider store={store}>
          <AuthModeProvider>
            <UserProvider>
              <RouterProvider router={router} />
            </UserProvider>
          </AuthModeProvider>
        </AuthProvider>
      </ThemeProvider>
    </StrictMode>
  )
}

createRoot(document.getElementById('root')!).render(<Root />)
