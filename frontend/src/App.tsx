import { useEffect, useState } from 'react'
import './App.css'
import { LoginForm } from './LoginForm'

function App() {
  const [user, setUser] = useState<string | null>(null);
  useEffect(() => {
    const getUser = async () => {
      try {
        const res = await fetch("/api/auth/me");
        if(res.ok) {
          const data = await res.json()
          setUser(data.username)
        }  
      }
      catch { /* Stay logged out */ }
    };
    getUser();
  }, []);

  return (
    <>
      { !user ? <LoginForm onLogin={setUser} />: <p>{user}</p> }
    </>
  )
}

export default App
