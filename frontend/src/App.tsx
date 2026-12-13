import { useEffect, useState } from 'react'
import './App.css'
import { LoginForm } from './LoginForm'

function App() {
  const [user, setUser] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const handleLogout = async () => {
    try{
      const res = await fetch("/api/auth/logout",{
        method: "POST"
      });
      if(res.ok) {
        setUser(null)
      }
    }
    catch { /* Network error: stay logged in */ }
  };

  useEffect(() => {
    const getUser = async () => {
      try {
        const res = await fetch("/api/auth/me");
        if(res.ok) {
          const data = await res.json()
          setUser(data.username)
        }  
      }
      catch { /* Stay logged out */ 
      }
      finally {
        setLoading(false)
      }
    };
    getUser();
  }, []);

  if(loading) return <p>Loading...</p>;
  return (
    <>
      { !user ? (
        <LoginForm onLogin={setUser} />
      ) : (
        <>
          <p>{user}</p> 
          <button onClick={handleLogout}>Log Out</button>
        </>
      )}
    </>
  )
}

export default App
