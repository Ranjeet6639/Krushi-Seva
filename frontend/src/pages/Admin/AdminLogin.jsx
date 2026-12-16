import "../Login.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../lib/api";

/*
  Admin sign-in. There is no register link, no social login and no
  "forgot password" here: admin accounts are created on the server with
  `npm run create-admin`. This page is not linked from the public home page.
*/
function AdminLogin() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Please enter email and password");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", { email, password, role: "admin" });

      localStorage.setItem("currentUser", JSON.stringify(response.data.user));
      localStorage.setItem("token", response.data.token);

      navigate("/admin");
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      {loading && (
        <div className="loader-overlay">
          <div className="loader"></div>
        </div>
      )}

      <div className="login-card">
        <h1>Admin Login</h1>

        {error && <p className="error-text">{error}</p>}

        <input
          type="email"
          placeholder="Admin email"
          className="input-field"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="input-field"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleLogin()}
        />

        <button className="login-btn" onClick={handleLogin}>
          Continue
        </button>
      </div>
    </div>
  );
}

export default AdminLogin;
