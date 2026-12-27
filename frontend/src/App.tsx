import { useEffect, useState } from 'react'
import './App.css'
import { LoginForm } from './pages/LoginFormPage'
import { Home } from './pages/HomePage';
import { SignUpForm } from './pages/SignUpFormPage';
import { Navigate, Route, Routes } from 'react-router';
import { registerOnUnauthorized, apiFetch } from './api/auth';
import { SearchPage } from './pages/SearchPage';
import { TyreStockPage } from './pages/TyreStockPage';
import { AddTyrePage } from './pages/AddTyrePage';

function App() {
  const [user, setUser] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const handleLogout = async () => {
    try{
      const res = await apiFetch("/api/auth/logout",{
        method: "POST"
      });
      if(res.ok) {
        setUser(null);
      }
    }
    catch { /* Network error: stay logged in */ }
  };

  useEffect(() => {
    registerOnUnauthorized(()=> setUser(null));
    const getUser = async () => {
      try {
        const res = await apiFetch("/api/auth/me");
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
      <Route path="/search" element= {user ? <SearchPage/>: <Navigate to="/" replace/>}/>
      <Route path="/tyre-stock/tyre/:tyreId" element= {user ? <TyreStockPage/>: <Navigate to="/" replace/>}/>
      <Route path="/create-tyre" element= {user ? <AddTyrePage/>: <Navigate to="/" replace/>}/>
      <Route path="*" element= {<Navigate to="/" replace/>}/>
    </Routes>
  )
}

export default App
