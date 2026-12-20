
import { useState } from "react";
import { LogIn } from "lucide-react";


export default function LoginForm({ onLogin, error }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);

    try {
      await onLogin(email, password);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="main-content">
      <section className="panel form-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">SYNAPS ACCOUNT</p>
            <h2>Selamat datang kembali!</h2>
            <p className="muted">
              Masuk untuk mengelola tugas perkuliahanmu.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="task-form">
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="field full">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Masukkan email"
              autoComplete="username"
              required
            />
          </div>

          <div className="field full">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              autoComplete="current-password"
              required
            />
          </div>

          <div className="form-actions full">
            <button
              type="submit"
              className="primary-button"
              disabled={loading}
            >
              <LogIn size={17} />
              {loading ? "Memproses..." : "Login"}
            </button>
          </div>

          <p className="muted full">
            Akun uji coba: prod.test1@gmail.com / Synaps123!
          </p>
        </form>
      </section>
    </main>
  );
}
