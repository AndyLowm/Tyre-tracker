import { useEffect, useState } from 'react'
import './App.css'
import { LoginForm } from './LoginForm'
import { Home } from './Home';
import { SignUpForm } from './SignUpForm';

function App() {
  const [user, setUser] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSignUp, setShowSignUp] = useState(false);

  const handleLogout = async () => {
    try{
      const res = await fetch("/api/auth/logout",{
        method: "POST"
      });
      if(res.ok) {
        setUser(null);
        setShowSignUp(false)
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
  return user 
  ? <Home user={user} onLogout = {handleLogout} /> 
  : showSignUp ? <SignUpForm onSignUp={setUser} onShowLogin={() => setShowSignUp(false)}/>
  : <LoginForm onLogin={setUser} onShowSignUp={() => setShowSignUp(true)} />
}

export default App
