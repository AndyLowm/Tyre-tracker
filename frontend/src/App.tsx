import { useEffect, useState } from 'react'
import './App.css'
import { LoginForm } from './LoginForm'
import { Home } from './Home';
import { SignUpForm } from './SignUpForm';
import { Navigate, Route, Routes } from 'react-router';

function App() {
  const [user, setUser] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const handleLogout = async () => {
    try{
      const res = await fetch("/api/auth/logout",{
        method: "POST"
      });
      if(res.ok) {
        setUser(null);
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
    <Routes>
      <Route path="/" element= {user ? <Home user={user} onLogout={handleLogout}/> : <Navigate to="/login" replace/>}/>
      <Route path="/login" element= {user ? <Navigate to="/" replace/> : <LoginForm onLogin={setUser}/>}/>
      <Route path="/signup" element= {user ? <Navigate to="/" replace/> : <SignUpForm onSignUp={setUser}/>}/>
      <Route path="*" element= {<Navigate to="/" replace/>}/>
    </Routes>
  )
}

export default App
