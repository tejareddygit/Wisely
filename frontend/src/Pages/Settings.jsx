import { useNavigate } from "react-router-dom";
import {
  UserRound,
  Mail,
  Sun,
  Moon,
  Monitor,
  Settings as SettingsIcon,
  IndianRupee,
  ShieldCheck,
  Info,
  LogOut,
  Check,
} from "lucide-react";

import { useAuth } from "../Hooks/useAuth";
import { useTheme } from "../Hooks/useTheme";

const themes = [
  {
    value: "light",
    name: "Light",
    icon: Sun,
  },
  {
    value: "dark",
    name: "Dark",
    icon: Moon,
  },
  {
    value: "system",
    name: "System",
    icon: Monitor,
  },
];

const Settings = () => {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      alert("Unable to logout. Please try again.");
    }
  };

  const cardStyle = `bg-white dark:bg-slate-900
    border border-slate-200 dark:border-slate-800
    rounded-2xl p-6 space-y-5`;

  return (
    <div className="space-y-6">
      {/* Heading */}

      <div>
        <div className="flex items-center gap-3">
          <SettingsIcon size={30} className="text-emerald-600" />

          <h1 className="text-3xl font-bold">Settings</h1>
        </div>

        <p
          className="text-slate-500
          dark:text-slate-400 mt-2"
        >
          Manage your account and application preferences.
        </p>
      </div>

      {/* Profile */}

      <div className={cardStyle}>
        <h2 className="text-xl font-semibold">Your Profile</h2>

        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-full
            bg-emerald-100 text-emerald-700
            flex items-center justify-center
            text-2xl font-bold"
          >
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div>
            <h3 className="text-lg font-semibold">{user?.name}</h3>

            <p className="text-sm text-slate-500">SpendWise Member</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div
            className="bg-slate-100
            dark:bg-slate-800 rounded-xl p-4"
          >
            <div
              className="flex items-center gap-2
              text-sm text-slate-500 mb-2"
            >
              <UserRound size={17} />
              Full Name
            </div>

            <p className="font-medium break-words">{user?.name}</p>
          </div>

          <div
            className="bg-slate-100
            dark:bg-slate-800 rounded-xl p-4"
          >
            <div
              className="flex items-center gap-2
              text-sm text-slate-500 mb-2"
            >
              <Mail size={17} />
              Email Address
            </div>

            <p className="font-medium break-all">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Appearance */}

      <div className={cardStyle}>
        <div>
          <h2 className="text-xl font-semibold">Appearance</h2>

          <p className="text-sm text-slate-500 mt-1">
            Choose how SpendWise looks on your device.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          {themes.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.value}
                onClick={() => setTheme(item.value)}
                aria-pressed={theme === item.value}
                className={`relative p-5 rounded-xl
                  border-2 text-center
                  ${
                    theme === item.value
                      ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950"
                      : "border-slate-200 dark:border-slate-700"
                  }`}
              >
                {theme === item.value && (
                  <Check
                    size={18}
                    className="absolute top-3 right-3
                      text-emerald-600"
                  />
                )}

                <Icon
                  size={30}
                  className="mx-auto mb-3
                    text-emerald-600"
                />

                <p className="font-medium">{item.name}</p>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-500">
          Your appearance preference is saved on this device.
        </p>
      </div>

      {/* Currency */}

      <div className={cardStyle}>
        <h2 className="text-xl font-semibold">Currency</h2>

        <div className="flex items-center gap-4">
          <div
            className="bg-emerald-100
            text-emerald-700 p-3 rounded-xl"
          >
            <IndianRupee size={26} />
          </div>

          <div>
            <h3 className="font-medium">Indian Rupee (INR)</h3>

            <p className="text-sm text-slate-500 mt-1">
              SpendWise currently supports INR only.
            </p>
          </div>
        </div>
      </div>

      {/* Privacy */}

      <div className={cardStyle}>
        <div className="flex items-center gap-2">
          <ShieldCheck size={24} className="text-emerald-600" />

          <h2 className="text-xl font-semibold">Privacy and Security</h2>
        </div>

        <div
          className="space-y-3 text-sm
          text-slate-600 dark:text-slate-400"
        >
          <p>
            Your financial records are associated with your individual SpendWise
            account.
          </p>

          <p>Passwords are hashed before being stored in the database.</p>

          <p>Authentication uses HTTP-only cookies.</p>

          <p>
            SpendWise does not connect to your bank account or execute financial
            transactions.
          </p>
        </div>
      </div>

      {/* About */}

      <div className={cardStyle}>
        <div className="flex items-center gap-2">
          <Info size={23} className="text-emerald-600" />

          <h2 className="text-xl font-semibold">About SpendWise</h2>
        </div>

        <h3
          className="text-lg font-bold
          text-emerald-600"
        >
          SpendWise
        </h3>

        <p className="text-sm text-slate-500">Version 1.0.0</p>

        <p
          className="text-sm text-slate-600
          dark:text-slate-400"
        >
          A personal finance and smart spending assistant designed to help users
          understand their expenses, build savings, plan budgets and improve
          their financial awareness.
        </p>

        <p className="text-sm font-medium">
          Spend smarter. Save better. Live wisely.
        </p>
      </div>

      {/* Logout */}

      <div className={cardStyle}>
        <h2 className="text-xl font-semibold">Account Session</h2>

        <p className="text-sm text-slate-500">
          Sign out of your current SpendWise session.
        </p>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2
            bg-red-600 hover:bg-red-700
            text-white px-5 py-3 rounded-lg"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Settings;
