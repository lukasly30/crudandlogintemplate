import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { register as apiRegister, setToken } from "../lib/clientAuth";

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await apiRegister(username, email, password);
    setLoading(false);
    if (!res.ok) {
      setError(res.data?.error || "Registration failed");
      return;
    }
    const { user, token } = res.data ?? {};
    if (token) {
      try { setToken(token); } catch (e) { }
      navigate("/");
    } else {
      setError("Registration succeeded but no token returned");
    }
  };

  return (
    <div className="max-w-md mx-auto p-4">
      <h2 className="text-2xl font-semibold mb-4">Register</h2>

      <form onSubmit={handleSubmit} className="grid gap-4">
        <div className="grid gap-1">
          <label htmlFor="username">Username</label>
          <input id="username" value={username} onChange={(e) => setUsername(e.target.value)} className="border p-2 rounded" />
        </div>

        <div className="grid gap-1">
          <label htmlFor="email">Email</label>
          <input id="email" value={email} onChange={(e) => setEmail(e.target.value)} className="border p-2 rounded" />
        </div>

        <div className="grid gap-1">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="border p-2 rounded" />
        </div>

        <div>
          <button type="submit" disabled={loading} className="bg-green-600 text-white px-4 py-2 rounded">
            {loading ? "Registering..." : "Register"}
          </button>
        </div>

        {error && <div className="text-sm text-red-600">{error}</div>}
      </form>
    </div>
  );
}
