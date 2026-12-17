import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Wallet,
  Eye,
  EyeOff,
  ChartPie,
  Target,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { useAuth } from "../Hooks/useAuth";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login({ email, password });
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to login. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      <div
        className="hidden lg:flex w-1/2 bg-emerald-950
                text-white flex-col justify-between p-12"
      >
        <div className="flex items-center gap-3">
          <Wallet size={32} className="text-emerald-400" />
          <h1 className="text-2xl font-bold">SpendWise</h1>
        </div>

        <div>
          <h2 className="text-5xl font-bold leading-tight">
            Spend smarter.
            <br />
            Save better.
            <br />
            Live wisely.
          </h2>

          <p className="text-emerald-200 mt-5">
            Take control of your money, one decision at a time.
          </p>

          <div className="space-y-5 mt-10">
            <div className="flex gap-3">
              <ChartPie className="text-emerald-400" />
              Understand your spending
            </div>

            <div className="flex gap-3">
              <Target className="text-emerald-400" />
              Achieve your dream goals
            </div>

            <div className="flex gap-3">
              <ShieldCheck className="text-emerald-400" />
              Build financial security
            </div>

            <div className="flex gap-3">
              <TrendingUp className="text-emerald-400" />
              Learn about investing
            </div>
          </div>
        </div>

        <p className="text-emerald-300 text-sm">
          Your money. Your goals. Your future.
        </p>
      </div>

      <div
        className="flex-1 flex items-center
                justify-center p-6"
      >
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-8">
            <Wallet className="text-emerald-600" />
            <span className="font-bold text-xl">SpendWise</span>
          </div>

          <h2 className="text-3xl font-bold text-slate-900">Welcome back</h2>

          <p className="text-slate-500 mt-2 mb-8">
            Sign in to manage your finances.
          </p>

          {error && (
            <div
              role="alert"
              className="bg-red-50 text-red-600
                            p-3 rounded-lg mb-4 text-sm"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-2">
                Email address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="w-full border border-slate-300
                                    rounded-lg p-3 bg-white outline-none
                                    focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium mb-2"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full border border-slate-300
                                        rounded-lg p-3 pr-12 bg-white
                                        outline-none focus:ring-2
                                        focus:ring-emerald-500"
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5
                                        text-slate-500"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600
                                hover:bg-emerald-700 text-white
                                font-semibold p-3 rounded-lg
                                disabled:opacity-50 transition"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p
            className="text-center text-sm
                        text-slate-500 mt-6"
          >
            Don't have an account?{" "}
            <Link to="/register" className="text-emerald-600 font-semibold">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
