// We bring in React so we can build our little app pieces.
// `useEffect` lets us run code when things start, and `useState` holds bits of information.
import React, { useEffect, useState } from "react";
// These help with moving between pages in our app (like clicking around a book).
import { Routes, Route, Link, useNavigate, Navigate } from "react-router-dom";
// These are the different pages (screens) we show the user.
import HomePage from "./pages/HomePage";
import CreatePage from "./pages/CreatePage";
import EditPage from "./pages/EditPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
// These talk to our little login system: `apiMe` asks "who is logged in?" and `apiLogout` logs out.
import { me as apiMe, logout as apiLogout } from "./lib/clientAuth";
// Tiny pop-up messages (toasts) so we can tell the user happy or sad things.
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const App = () => {
  // `user` will hold who is logged in. If nobody, it's `null`.
  const [user, setUser] = useState(null);
  // `checkingAuth` is true while we ask the server "are we logged in?" — like knocking on the door.
  const [checkingAuth, setCheckingAuth] = useState(true);
  // `navigate` is a helper to move to another page by code (like pressing a button for them).
  const navigate = useNavigate();

  useEffect(() => {
    // `mounted` helps us not do things after the page goes away.
    let mounted = true;
    // This funny little function asks the server: "who is logged in?"
    (async () => {
      try {
        const res = await apiMe();
        // If the server says yes and we're still here, remember the user.
        if (mounted && res.ok) setUser(res.data?.user ?? null);
      } catch (e) {
        // If asking fails, we just pretend no one is logged in — it's okay.
      } finally {
        // We finished asking, so we stop checking.
        if (mounted) setCheckingAuth(false);
      }
    })();
    // When some other part of the app says "auth changed", we ask again who is logged in.
    const onAuthChanged = async () => {
      try {
        const res = await apiMe();
        if (res.ok) setUser(res.data?.user ?? null);
        else setUser(null);
      } catch (e) { setUser(null); }
    };
    // Listen for the little "authChanged" bell.
    window.addEventListener('authChanged', onAuthChanged);
    // When this page goes away, stop listening and mark unmounted.
    return () => { mounted = false; window.removeEventListener('authChanged', onAuthChanged); };
  }, []);

  // When the user clicks logout, we tell the auth helper to forget the token,
  // clear our local `user` and send them back to the home page.
  const handleLogout = () => {
    try { apiLogout(); } catch (e) {}
    setUser(null);
    navigate('/');
  };

  // While we're checking if someone is logged in, show nothing (no flicker).
  if (checkingAuth) return null;

  return (
      <div className="main h-full">
        {/* The top bar that looks like a header or menu. */}
        <nav className="bg-gray-800">
          <div className="container mx-auto p-2 flex items-center justify-between">
            {/* Clicking the name takes you 'home'. */}
            <Link to="/"><h2 className="text-white text-2xl font-bold"></h2></Link>
            <div className="space-x-4 flex items-center text-gray-200">
              {/* If someone is logged in, show their name and a logout button. */}
              {user ? (
                <>
                  <span className="text-gray-100">Signed in as <strong className="ml-1">{user.username}</strong></span>
                  <button onClick={handleLogout} className="ml-4 bg-red-600 text-white px-3 py-1 rounded">Logout</button>
                </>
              ) : (
                /* If no one is logged in, show links to Login or Register pages. */
                <>
                  <Link className="text-gray-200 hover:text-white" to="/login">Login</Link>
                  <Link className="text-gray-200 hover:text-white" to="/register">Register</Link>
                </>
              )}
            </div>
          </div>
        </nav>
        {/* The main area where page content shows. */}
        <div className="container mx-auto p-2 h-full">
        {user ? (
          // If someone is logged in, allow them to see the app pages.
          <Routes>
            <Route index element={<HomePage />} />
            <Route path="create" element={<CreatePage/>} />
            <Route path="edit/:id" element={<EditPage/>} />
            {/* If someone tries to go to login/register while already logged in, send them to home. */}
            <Route path="login" element={<Navigate to="/" replace />} />
            <Route path="register" element={<Navigate to="/" replace />} />
          </Routes>
        ) : (
          // If nobody is logged in, only show login/register pages and send any other page to login.
          <Routes>
            <Route path="login" element={<LoginPage/>} />
            <Route path="register" element={<RegisterPage/>} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        )}
        </div>
        {/* This shows small floating messages (like 'Saved!' or 'Error!'). */}
        <ToastContainer />
      </div>
  );
}

export default App;
