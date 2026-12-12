import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext({ user: null, authLoading: true, signOut: async () => {} })

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    let authEventReceived = false
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventReceived = true
      setUser(session?.user ?? null)
      setAuthLoading(false)
    })

    supabase.auth.getSession()
      .then(({ data: sessionData }) => {
        if (authEventReceived) return
        setUser(sessionData.session?.user ?? null)
        setAuthLoading(false)
      })
      .catch(() => {
        if (authEventReceived) return
        setUser(null)
        setAuthLoading(false)
      })

    return () => data.subscription.unsubscribe()
  }, [])

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }, [])

  return (
    <AuthContext.Provider value={{ user, authLoading, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
