import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login as apiLogin, setToken } from "../lib/clientAuth";

export default function LoginPage() {
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await apiLogin(emailOrUsername, password);
    setLoading(false);
    if (!res.ok) {
      setError(res.data?.error || "Login failed");
      return;
    }
    const { user, token } = res.data ?? {};
    if (token) {
      try { setToken(token); } catch (e) { }
      navigate("/");
    } else {
      setError("Login succeeded but no token returned");
    }
  };

  return (
    <div className="max-w-md mx-auto p-4">
      <h2 className="text-2xl font-semibold mb-4">Login</h2>
      <form onSubmit={handleSubmit} className="grid gap-4">
        <div className="grid gap-1">
          <label htmlFor="emailOrUsername">Email or Username</label>
          <input id="emailOrUsername" value={emailOrUsername} onChange={(e) => setEmailOrUsername(e.target.value)} className="border p-2 rounded" />
        </div>

        <div className="grid gap-1">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="border p-2 rounded" />
        </div>

        <div>
          <button type="submit" disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded">
            {loading ? "Logging in..." : "Login"}
          </button>
        </div>

        {error && <div className="text-sm text-red-600">{error}</div>}
      </form>
    </div>
  );
}
