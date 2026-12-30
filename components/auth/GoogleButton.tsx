'use client'

import Tx from '@/components/ui/Tx'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import styles from './auth.module.css'

// "Continue with Google" for /login and /signup. Supabase sends the user to
// Google and back to /dashboard; the DB trigger creates the profiles row.

export default function GoogleButton() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // coming back with the browser's Back button must not leave the button stuck
  useEffect(() => {
    const reset = () => setLoading(false)
    window.addEventListener('pageshow', reset)
    return () => window.removeEventListener('pageshow', reset)
  }, [])

  const signIn = async () => {
    setError('')
    setLoading(true)
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/dashboard` },
    })
    if (oauthError) {
      setError(oauthError.message)
      setLoading(false)
    }
  }

  return (
    <>
      <button type="button" className={styles.google} onClick={signIn} disabled={loading}>
        <Tx>{loading ? 'Opening Google…' : 'Continue with Google'}</Tx>
      </button>
      {error && <p className={styles.error}>{error}</p>}
      <p className={styles.or}><Tx>or use your email</Tx></p>
    </>
  )
}
