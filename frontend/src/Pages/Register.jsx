import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Wallet } from "lucide-react";
import { useAuth } from "../Hooks/useAuth";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
      });

      navigate("/login", { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const inputStyle =
    "w-full border border-slate-300 rounded-lg " +
    "p-3 outline-none focus:ring-2 focus:ring-emerald-500";

  return (
    <div
      className="min-h-screen bg-slate-100
            flex items-center justify-center p-6"
    >
      <div
        className="w-full max-w-md bg-white
                rounded-2xl shadow-sm border border-slate-200 p-8"
      >
        <div className="flex items-center justify-center gap-2 mb-6">
          <Wallet className="text-emerald-600" size={28} />
          <h1 className="text-2xl font-bold">SpendWise</h1>
        </div>

        <h2 className="text-2xl font-bold text-center">Create your account</h2>

        <p className="text-slate-500 text-center text-sm mt-2 mb-6">
          Start your journey towards smarter spending.
        </p>

        {error && (
          <div
            role="alert"
            className="bg-red-50 text-red-600
                        rounded-lg p-3 mb-4 text-sm"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm mb-2">
              Full name
            </label>
            <input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter your name"
              autoComplete="name"
              minLength={2}
              required
              className={inputStyle}
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm mb-2">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              autoComplete="email"
              required
              className={inputStyle}
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm mb-2">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
              minLength={8}
              required
              className={inputStyle}
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm mb-2">
              Confirm password
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              required
              className={inputStyle}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600
                            hover:bg-emerald-700 text-white
                            font-semibold rounded-lg p-3
                            disabled:opacity-50 transition"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="text-sm text-center text-slate-500 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-emerald-600 font-semibold">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
