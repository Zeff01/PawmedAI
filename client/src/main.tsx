import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import { registerSW } from 'virtual:pwa-register'
import { useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { authKeys } from '@/hooks/useAuth'
import { forgetUserType } from '@/lib/userTypeCache'
import { UserTypeDialog } from '@/features/classify-dss/components/UserTypeDialog'
import { RoutePending } from '@/components/RoutePending'

const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  defaultPendingComponent: RoutePending,
  defaultPendingMs: 150,
  defaultPendingMinMs: 300,
  scrollRestoration: true,
})

const queryClient = new QueryClient()

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

function AuthSync() {
  useEffect(() => {
    const { data: subscription } = supabase.auth.onAuthStateChange(
      (event, session) => {
        // Re-run route guards so a page that depends on the session (the
        // public /classify landing vs the tool) switches without a reload.
        if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
          void router.invalidate()
        }
        if (!session) {
          queryClient.setQueryData(authKeys.me, null)
          queryClient.removeQueries({ queryKey: authKeys.me })
          forgetUserType()
          return
        }
        queryClient.invalidateQueries({ queryKey: authKeys.me })
      },
    )

    return () => {
      subscription.subscription.unsubscribe()
    }
  }, [])

  return null
}

const rootElement = document.getElementById('app')!

// The prerendered HTML puts a static copy of the page inside #app, for
// crawlers and first paint; createRoot replaces it. So "already mounted" is
// tracked with a flag rather than by #app being empty.
if (!rootElement.hasAttribute('data-mounted')) {
  rootElement.setAttribute('data-mounted', '')
  registerSW({ immediate: true })
  const root = ReactDOM.createRoot(rootElement)
  root.render(
    <QueryClientProvider client={queryClient}>
      <AuthSync />
      <UserTypeDialog />
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}
