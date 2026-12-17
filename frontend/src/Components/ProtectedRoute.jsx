import { Navigate, Outlet } from "react-router-dom";
import { AlertTriangle, RefreshCw, LoaderCircle } from "lucide-react";
import { useAuth } from "../Hooks/useAuth";

const ProtectedRoute = () => {
  const { user, loading, authError, checkAuth } = useAuth();

  if (loading) {
    return (
      <div
        className="min-h-screen flex flex-col
        items-center justify-center gap-3
        bg-slate-50 dark:bg-slate-950
        dark:text-white"
      >
        <LoaderCircle size={32} className="animate-spin text-emerald-600" />

        <p>Loading SpendWise...</p>
      </div>
    );
  }

  if (authError) {
    return (
      <div
        className="min-h-screen flex items-center
        justify-center p-5 bg-slate-50
        dark:bg-slate-950 dark:text-white"
      >
        <div
          role="alert"
          className="w-full max-w-md p-8 rounded-2xl
          bg-white dark:bg-slate-900
          border border-slate-200
          dark:border-slate-800
          text-center space-y-5 shadow-sm"
        >
          <div
            className="w-16 h-16 mx-auto rounded-full
            flex items-center justify-center
            bg-amber-100 dark:bg-amber-950"
          >
            <AlertTriangle size={32} className="text-amber-600" />
          </div>

          <h1 className="text-2xl font-bold">Connection Problem</h1>

          <p className="text-slate-500 dark:text-slate-400">{authError}</p>

          <p className="text-sm text-slate-500">
            We couldn't verify your session. Check your connection and try
            again.
          </p>

          <button
            type="button"
            onClick={checkAuth}
            className="w-full flex items-center
            justify-center gap-2 p-3 rounded-lg
            bg-emerald-600 hover:bg-emerald-700
            text-white font-medium"
          >
            <RefreshCw size={18} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
