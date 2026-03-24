import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchCoordinatorMe, updateCoordinatorProfile } from "../data/api";
import { getAuth } from "../data/auth";
import { DEPARTMENT_OPTIONS } from "../data/departments";

function CoordinatorProfileEditPage() {
  const navigate = useNavigate();
  const [alert, setAlert] = useState("");
  const [loading, setLoading] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", department: "" });

  useEffect(() => {
    const auth = getAuth();
    if (!auth?.token || auth?.user?.role !== "coordinator") {
      navigate("/coordinator/auth");
      return;
    }

    fetchCoordinatorMe()
      .then((res) => {
        setForm({
          name: res.coordinator?.name || "",
          phone: res.coordinator?.phone || "",
          department: res.coordinator?.department || ""
        });
      })
      .catch((err) => setAlert(err.message || "Failed to load profile."));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setLoading(true);
      setAlert("");
      if (form.phone && !/^\d{10}$/.test(String(form.phone))) {
        setAlert("Phone number must be exactly 10 digits.");
        return;
      }

      const fd = new FormData();
      fd.append("name", form.name || "");
      fd.append("phone", form.phone || "");
      fd.append("department", form.department || "");
      if (photoFile) fd.append("photo", photoFile);

      await updateCoordinatorProfile(fd);
      navigate("/coordinator/dashboard");
    } catch (err) {
      setAlert(err.message || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container page">
      <section className="back-row">
        <Link className="btn btn-ghost btn-small" to="/coordinator/dashboard">Back to Dashboard</Link>
      </section>
      <section className="form-wrap reveal visible">
        <form className="event-form" onSubmit={handleSubmit}>
          <p className="kicker">Coordinator Panel</p>
          <h1>Update Profile</h1>
          <label>Name<input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required /></label>
          <label>
            Phone
            <input
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value.replace(/\D/g, "").slice(0, 10) }))}
              inputMode="numeric"
              maxLength={10}
              required
            />
          </label>
          <label>
            Department
            <select value={form.department} onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))} required>
              <option value="">Select department</option>
              {DEPARTMENT_OPTIONS.map((dept) => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </label>
          <label>Photo Upload<input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} /></label>
          <button className="btn" type="submit" disabled={loading}>{loading ? "Updating..." : "Save Profile"}</button>
          {!!alert && <p className="alert" style={{ color: "#ff8a8a" }}>{alert}</p>}
        </form>
      </section>
    </main>
  );
}

export default CoordinatorProfileEditPage;
