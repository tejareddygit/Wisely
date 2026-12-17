import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./Pages/Login";
import Register from "./Pages/Register";
import Dashboard from "./Pages/DashBoard";
import Transactions from "./Pages/Transaction";
import NewTransaction from "./Pages/NewTransaction";
import Accounts from "./Pages/Accounts";

import ProtectedRoute from "./Components/ProtectedRoute";
import DashboardLayout from "./Layout/DashBoardLayout";

const Placeholder = ({ title }) => (
  <div>
    <h1 className="text-2xl font-bold">{title}</h1>
    <p className="text-slate-500 mt-2">This page is under development.</p>
  </div>
);

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/new-transaction" element={<NewTransaction />} />

          <Route path="/transactions" element={<Transactions />} />

          <Route path="/edit-transaction" element={<NewTransaction />} />

          <Route path="/accounts" element={<Accounts />} />

          <Route
            path="/dream-goals"
            element={<Placeholder title="Dream Goals" />}
          />

          <Route
            path="/emergency-fund"
            element={<Placeholder title="Emergency Fund" />}
          />

          <Route
            path="/budget"
            element={<Placeholder title="Monthly Budget" />}
          />

          <Route
            path="/investments"
            element={<Placeholder title="Investment Learning" />}
          />

          <Route path="/settings" element={<Placeholder title="Settings" />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
