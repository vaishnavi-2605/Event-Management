import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login, registerCoordinator } from "../data/api";
import { saveAuth } from "../data/auth";
import { DEPARTMENT_OPTIONS } from "../data/departments";

function CoordinatorAuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [alert, setAlert] = useState("");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    username: "",
    department: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  function updateField(key, value) {
    setAlert("");
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function formatAuthError(message, authMode) {
    const raw = String(message || "").trim();
    if (!raw) return authMode === "login" ? "Login failed. Please try again." : "Registration failed. Please check details and try again.";

    if (raw === "Failed to fetch") return "Cannot connect to server. Start backend and check internet/network.";
    if (raw === "Invalid credentials.") return "Incorrect username or password.";
    if (raw === "Username and password are required.") return "Please enter both username and password.";
    if (raw === "Please fill all required coordinator fields.") return "Please fill all required fields before submitting.";
    return raw;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (mode === "register") {
        if (!String(form.phone || "").trim()) {
          setAlert("Please enter phone number.");
          return;
        }
        if (!/^\d{10}$/.test(String(form.phone || "").trim())) {
          setAlert("Phone number must be exactly 10 digits.");
          return;
        }
      }

      const password = String(form.password || "");
      if (password.length < 6) {
        setAlert("Password is too short. Use at least 6 characters.");
        return;
      }
      if (mode === "register" && form.password !== form.confirmPassword) {
        setAlert("Confirm password does not match the password.");
        return;
      }

      setLoading(true);
      const payload = mode === "login"
        ? { username: form.username, password: form.password }
        : (() => {
            const fd = new FormData();
            fd.append("name", form.name);
            fd.append("username", form.username);
            fd.append("department", form.department);
            fd.append("phone", form.phone);
            fd.append("email", form.email);
            fd.append("password", form.password);
            if (photoFile) fd.append("photo", photoFile);
            return fd;
          })();

      const response = mode === "login" ? await login(payload) : await registerCoordinator(payload);
      const auth = saveAuth(response);

      if (auth.user.role === "super_admin" || auth.user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/coordinator/dashboard");
      }
    } catch (error) {
      setAlert(formatAuthError(error?.message, mode));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container page">
      <section className="form-wrap reveal visible">
        <form className="event-form" onSubmit={handleSubmit}>
          <p className="kicker">Coordinator Portal</p>
          <h1>{mode === "login" ? "Login" : "Register Coordinator"}</h1>

          <div className="featured-filters">
            <button type="button" className={`filter-btn ${mode === "login" ? "active" : ""}`} onClick={() => setMode("login")}>
              Login
            </button>
            <button type="button" className={`filter-btn ${mode === "register" ? "active" : ""}`} onClick={() => setMode("register")}>
              Register
            </button>
          </div>

          {mode === "register" && (
            <>
              <label>Name<input value={form.name} onChange={(e) => updateField("name", e.target.value)} required /></label>
              <label>Username<input value={form.username} onChange={(e) => updateField("username", e.target.value.toLowerCase())} required /></label>
              <label>
                Department
                <select value={form.department} onChange={(e) => updateField("department", e.target.value)} required>
                  <option value="">Select department</option>
                  {DEPARTMENT_OPTIONS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Phone
                <input
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value.replace(/\D/g, "").slice(0, 10))}
                  inputMode="numeric"
                  maxLength={10}
                  required
                />
              </label>
              <label>Photo Upload<input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} /></label>
            </>
          )}

          {mode === "login" ? (
            <label>Username<input value={form.username} onChange={(e) => updateField("username", e.target.value.toLowerCase())} required /></label>
          ) : (
            <label>Email<input type="email" value={form.email} onChange={(e) => updateField("email", e.target.value)} required /></label>
          )}
          <label>
            Password
            <input
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={(e) => updateField("password", e.target.value)}
              minLength={6}
              required
            />
          </label>
          {mode === "register" && (
            <label>
              Confirm Password
              <input
                type={showPassword ? "text" : "password"}
                value={form.confirmPassword}
                onChange={(e) => updateField("confirmPassword", e.target.value)}
                minLength={6}
                required
              />
            </label>
          )}
          <label className="checkline">
            <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />
            Show password
          </label>

          <button className="btn" type="submit" disabled={loading}>{loading ? "Please wait..." : mode === "login" ? "Login" : "Register"}</button>
          {!!alert && <p className="alert" style={{ color: "#ff8a8a" }}>{alert}</p>}
        </form>
      </section>
    </main>
  );
}

export default CoordinatorAuthPage;
