import { createContext, useContext, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { get, onValue, ref, set, update } from 'firebase/database'
import { auth, db } from '../firebase'
import { CATEGORIES } from '../data/categories'
import BottomTabBar from '../components/BottomTabBar'

export function isValidSignup(email, password, displayName) {
  return (
    typeof email === 'string' &&
    email.includes('@') &&
    typeof password === 'string' &&
    password.length >= 6 &&
    typeof displayName === 'string' &&
    displayName.trim().length > 0
  )
}

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [avatar, setAvatar] = useState(null)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser)
      setLoading(false)
    })
    return unsubscribe
  }, [])

  useEffect(() => {
    if (!user) {
      setAvatar(null)
      return undefined
    }

    // Self-heal: some accounts (created directly in the Firebase console,
    // or predating the `users/<uid>` profile table) have no profile
    // record, which breaks "ver meu perfil" with "Usuário não encontrado".
    // Backfill it from the Auth profile the first time we see this.
    get(ref(db, `users/${user.uid}`)).then((snapshot) => {
      if (!snapshot.exists()) {
        set(ref(db, `users/${user.uid}`), {
          displayName: user.displayName || 'Sem nome',
          avatar: '🦸',
          createdAt: Date.now(),
        })
      }
    })

    const unsubscribe = onValue(ref(db, `users/${user.uid}/avatar`), (snapshot) => {
      setAvatar(snapshot.val())
    })
    return unsubscribe
  }, [user])

  async function signUp(email, password, displayName, avatar) {
    if (!isValidSignup(email, password, displayName)) {
      throw new Error('Dados de cadastro inválidos')
    }
    const credential = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(credential.user, { displayName: displayName.trim() })
    await set(ref(db, `users/${credential.user.uid}`), {
      displayName: displayName.trim(),
      avatar,
      createdAt: Date.now(),
    })
  }

  async function logIn(email, password) {
    await signInWithEmailAndPassword(auth, email, password)
  }

  async function updateUserProfile(displayName, nextAvatar) {
    await updateProfile(auth.currentUser, { displayName: displayName.trim() })
    await update(ref(db, `users/${user.uid}`), {
      displayName: displayName.trim(),
      avatar: nextAvatar,
    })
    // updateProfile() does not trigger onAuthStateChanged, so force a
    // re-render with a new object reference carrying the new displayName.
    setUser({ ...auth.currentUser })
  }

  async function logOut() {
    // Clear this user's presence in every category before signing out:
    // once signed out, the RTDB rules would reject the removal, leaving a
    // stale "online" entry behind (final-review finding).
    if (user) {
      const presenceClears = {}
      for (const category of CATEGORIES) {
        presenceClears[`presence/${category.id}/${user.uid}`] = null
      }
      await update(ref(db), presenceClears)
    }
    await signOut(auth)
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, avatar, signUp, logIn, logOut, updateUserProfile }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  return (
    <>
      {children}
      <BottomTabBar />
    </>
  )
}
