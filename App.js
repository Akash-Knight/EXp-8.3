import React, { useState } from "react";
import axios from "axios";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/api/login", { email, password });
      setToken(res.data.token);
      setRole(res.data.role);
      setMessage(`✅ Logged in as ${res.data.role}`);
    } catch {
      setMessage("❌ Invalid login");
    }
  };

  const accessRoute = async (endpoint) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/${endpoint}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage(res.data.message);
    } catch (err) {
      setMessage(err.response?.data?.message || "Access denied!");
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: "80px auto", fontFamily: "Arial" }}>
      <h2>Role-Based Access Control</h2>

      {!token && (
        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ display: "block", marginBottom: 10, width: "100%", padding: 8 }}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ display: "block", marginBottom: 10, width: "100%", padding: 8 }}
          />
          <button type="submit">Login</button>
        </form>
      )}

      {token && (
        <div style={{ marginTop: 20 }}>
          <p><strong>Logged in as:</strong> {role}</p>
          <button onClick={() => accessRoute("admin")}>Admin Route</button>
          <button onClick={() => accessRoute("moderator")} style={{ marginLeft: 8 }}>Moderator Route</button>
          <button onClick={() => accessRoute("user")} style={{ marginLeft: 8 }}>User Route</button>
          <button onClick={() => { setToken(""); setRole(""); }} style={{ marginLeft: 8 }}>Logout</button>
        </div>
      )}

      {message && <p style={{ marginTop: 20 }}>{message}</p>}
    </div>
  );
}

export default App;
