import { useState } from "react";

import {
  Landmark,
  CalendarDays,
  ShieldCheck,
  GraduationCap,
  Calculator,
  Info,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

import { formatCurrency } from "../Utils/currency";

const investmentOptions = [
  {
    id: "fd",
    name: "Fixed Deposit",
    shortName: "FD",
    icon: Landmark,
    description: "Deposit a lump sum for a fixed period and earn interest.",

    benefits: [
      "Predictable returns under agreed deposit terms",
      "Simple to understand",
      "Different tenure options",
    ],

    risks: [
      "Premature withdrawal may attract penalties",
      "Returns may not keep up with inflation",
      "Interest income may be taxable",
      "Bank failure risk and deposit insurance limits",
    ],

    liquidity:
      "Depends on the deposit terms. Early withdrawal may be restricted or penalized.",
  },

  {
    id: "rd",
    name: "Recurring Deposit",
    shortName: "RD",
    icon: CalendarDays,
    description: "Save a fixed amount every month and earn interest over time.",

    benefits: [
      "Encourages regular saving",
      "Does not require a large initial deposit",
      "Predictable returns under agreed terms",
    ],

    risks: [
      "Missed installments may attract penalties",
      "Early closure may reduce returns",
      "Interest income may be taxable",
      "Bank failure risk and deposit insurance limits",
    ],

    liquidity:
      "Generally intended for a fixed tenure. Early closure depends on the institution.",
  },

  {
    id: "bond",
    name: "Government Bonds",
    shortName: "Bonds",
    icon: ShieldCheck,
    description:
      "Government securities are instruments through which governments borrow money.",

    benefits: [
      "Sovereign backing for central government securities",
      "Periodic interest for coupon-paying bonds",
      "Different maturity periods",
    ],

    risks: [
      "Market prices change with interest rates",
      "Selling before maturity may result in a loss",
      "Inflation can reduce real returns",
      "Liquidity varies between securities",
    ],

    liquidity:
      "Tradable securities may be sold before maturity, but their market value can change.",
  },
];

const Investment = () => {
  const [selected, setSelected] = useState("fd");

  const [principal, setPrincipal] = useState("100000");
  const [monthlyDeposit, setMonthlyDeposit] = useState("5000");
  const [rate, setRate] = useState("7");
  const [years, setYears] = useState("3");

  const option = investmentOptions.find((item) => item.id === selected);

  const annualRate = Number(rate) / 100;
  const tenure = Number(years);

  const validInputs =
    rate.trim() !== "" &&
    years.trim() !== "" &&
    Number.isFinite(annualRate) &&
    annualRate >= 0 &&
    annualRate <= 1 &&
    Number.isInteger(tenure) &&
    tenure >= 1 &&
    tenure <= 30 &&
    (selected === "rd"
      ? monthlyDeposit.trim() !== "" &&
        Number.isFinite(Number(monthlyDeposit)) &&
        Number(monthlyDeposit) > 0 &&
        Number(monthlyDeposit) <= 100000000
      : principal.trim() !== "" &&
        Number.isFinite(Number(principal)) &&
        Number(principal) > 0 &&
        Number(principal) <= 100000000);

  let invested = 0;
  let maturity = 0;
  let annualCoupon = 0;

  if (validInputs) {
    if (selected === "fd") {
      invested = Number(principal);

      // Quarterly compounding
      maturity = invested * Math.pow(1 + annualRate / 4, 4 * tenure);
    } else if (selected === "rd") {
      const deposit = Number(monthlyDeposit);
      const months = tenure * 12;

      invested = deposit * months;

      // Assume deposits at the beginning of each month
      // and quarterly-equivalent compound growth.

      for (let i = 0; i < months; i++) {
        maturity += deposit * Math.pow(1 + annualRate / 4, (months - i) / 3);
      }
    } else {
      invested = Number(principal);

      annualCoupon = invested * annualRate;

      // Assume a fixed coupon bond purchased
      // and redeemed at face value.

      maturity = invested + annualCoupon * tenure;
    }
  }

  const interest = Math.max(0, maturity - invested);

  // Existing currency utility expects paise.
  const money = (amount) => formatCurrency(Math.round(amount * 100));

  const chartData = [
    {
      name: "Principal",
      value: invested,
      color: "#93c5fd",
    },
    {
      name: "Interest",
      value: interest,
      color: "#10b981",
    },
  ].filter((item) => item.value > 0);

  const inputStyle = `w-full p-3 rounded-lg
    border border-slate-300 dark:border-slate-700
    bg-white dark:bg-slate-800 outline-none
    focus:ring-2 focus:ring-emerald-500`;

  const cardStyle = `bg-white dark:bg-slate-900
    border border-slate-200 dark:border-slate-800
    rounded-2xl p-5`;

  const Icon = option.icon;

  return (
    <div className="space-y-6">
      {/* Heading */}

      <div>
        <div className="flex items-center gap-3">
          <GraduationCap size={32} className="text-emerald-600" />

          <h1 className="text-3xl font-bold">Investment Learning</h1>
        </div>

        <p
          className="text-slate-500
          dark:text-slate-400 mt-2"
        >
          Understand financial instruments and explore how your savings could
          grow.
        </p>
      </div>

      {/* Investment selection */}

      <div className="grid sm:grid-cols-3 gap-4">
        {investmentOptions.map((item) => {
          const ItemIcon = item.icon;

          return (
            <button
              key={item.id}
              onClick={() => setSelected(item.id)}
              className={`text-left rounded-2xl p-5
                border-2 transition-colors
                ${
                  selected === item.id
                    ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                }`}
            >
              <ItemIcon size={28} className="text-emerald-600 mb-3" />

              <h2 className="font-semibold text-lg">{item.name}</h2>

              <p
                className="text-sm text-slate-500
                dark:text-slate-400 mt-2"
              >
                {item.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Learning section */}

      <div className={`${cardStyle} space-y-5`}>
        <div className="flex items-center gap-3">
          <div
            className="bg-emerald-100
            text-emerald-700 rounded-xl p-3"
          >
            <Icon size={26} />
          </div>

          <div>
            <h2 className="text-xl font-semibold">
              Understanding {option.name}
            </h2>

            <p className="text-sm text-slate-500 mt-1">{option.description}</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {/* Benefits */}

          <div
            className="bg-emerald-50
            dark:bg-emerald-950 rounded-xl p-4"
          >
            <h3
              className="font-semibold
              text-emerald-700 dark:text-emerald-300 mb-4"
            >
              Benefits
            </h3>

            <div className="space-y-3">
              {option.benefits.map((item) => (
                <div key={item} className="flex items-start gap-2">
                  <CheckCircle
                    size={17}
                    className="text-emerald-600
                      shrink-0 mt-0.5"
                  />

                  <p className="text-sm">{item}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Risks */}

          <div
            className="bg-amber-50
            dark:bg-amber-950 rounded-xl p-4"
          >
            <h3
              className="font-semibold
              text-amber-700 dark:text-amber-300 mb-4"
            >
              Risks and Limitations
            </h3>

            <div className="space-y-3">
              {option.risks.map((item) => (
                <div key={item} className="flex items-start gap-2">
                  <AlertTriangle
                    size={17}
                    className="text-amber-600
                      shrink-0 mt-0.5"
                  />

                  <p className="text-sm">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          className="flex items-start gap-3
          bg-slate-100 dark:bg-slate-800
          rounded-xl p-4"
        >
          <Info size={20} className="text-blue-500 shrink-0" />

          <div>
            <h3 className="font-medium">Liquidity</h3>

            <p
              className="text-sm text-slate-500
              dark:text-slate-400 mt-1"
            >
              {option.liquidity}
            </p>
          </div>
        </div>
      </div>

      {/* Calculator */}

      <div className="grid xl:grid-cols-2 gap-5">
        <div className={`${cardStyle} space-y-5`}>
          <div className="flex items-center gap-2">
            <Calculator size={23} className="text-emerald-600" />

            <h2 className="text-xl font-semibold">
              {option.shortName} Calculator
            </h2>
          </div>

          {selected === "rd" ? (
            <div>
              <label
                htmlFor="monthlyDeposit"
                className="block text-sm font-medium mb-2"
              >
                Monthly Deposit (₹)
              </label>

              <input
                id="monthlyDeposit"
                type="number"
                min="1"
                max="100000000"
                value={monthlyDeposit}
                onChange={(e) => setMonthlyDeposit(e.target.value)}
                className={inputStyle}
              />
            </div>
          ) : (
            <div>
              <label
                htmlFor="principal"
                className="block text-sm font-medium mb-2"
              >
                {selected === "bond"
                  ? "Bond Face Value (₹)"
                  : "Deposit Amount (₹)"}
              </label>

              <input
                id="principal"
                type="number"
                min="1"
                max="100000000"
                value={principal}
                onChange={(e) => setPrincipal(e.target.value)}
                className={inputStyle}
              />
            </div>
          )}

          <div>
            <label htmlFor="rate" className="block text-sm font-medium mb-2">
              {selected === "bond"
                ? "Annual Coupon Rate (%)"
                : "Annual Interest Rate (%)"}
            </label>

            <input
              id="rate"
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className={inputStyle}
            />

            <p className="text-xs text-slate-500 mt-2">
              Enter an assumed rate. This is not a live rate.
            </p>
          </div>

          <div>
            <label htmlFor="years" className="block text-sm font-medium mb-2">
              Tenure (Years)
            </label>

            <input
              id="years"
              type="number"
              min="1"
              max="30"
              step="1"
              value={years}
              onChange={(e) => setYears(e.target.value)}
              className={inputStyle}
            />
          </div>

          {!validInputs && (
            <p role="alert" className="text-sm text-red-500">
              Enter a valid positive amount, a rate between 0 and 100%, and a
              whole-number tenure between 1 and 30 years.
            </p>
          )}

          <div className="text-sm text-slate-500">
            {selected === "fd" && "Assumption: quarterly compound interest."}

            {selected === "rd" &&
              "Assumption: monthly deposits at the beginning of each month with quarterly-equivalent compounding."}

            {selected === "bond" &&
              "Assumption: fixed coupon, purchase at face value, redemption at face value and no coupon reinvestment."}
          </div>
        </div>

        {/* Calculator results */}

        <div className={`${cardStyle} space-y-5`}>
          <h2 className="text-xl font-semibold">Estimated Returns</h2>

          {validInputs ? (
            <>
              <div
                className="bg-emerald-950
                text-white rounded-xl p-5"
              >
                <p className="text-sm text-emerald-300">
                  {selected === "bond"
                    ? "Total Cash Received Over Tenure"
                    : "Estimated Maturity Amount"}
                </p>

                <h2
                  className="text-3xl font-bold
                  mt-3 break-words"
                >
                  {money(maturity)}
                </h2>
              </div>

              <div className="h-56 min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {chartData.map((item) => (
                        <Cell key={item.name} fill={item.color} />
                      ))}
                    </Pie>

                    <Tooltip formatter={(value) => money(value)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-3">
                <div
                  className="flex justify-between
                  items-center gap-3"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3
                      rounded-full bg-blue-300"
                    />

                    <span className="text-sm text-slate-500">Principal</span>
                  </div>

                  <span className="font-semibold">{money(invested)}</span>
                </div>

                <div
                  className="flex justify-between
                  items-center gap-3"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3
                      rounded-full bg-emerald-500"
                    />

                    <span className="text-sm text-slate-500">
                      Total Interest
                    </span>
                  </div>

                  <span
                    className="font-semibold
                    text-emerald-600"
                  >
                    {money(interest)}
                  </span>
                </div>

                {selected === "bond" && (
                  <div
                    className="border-t
                    border-slate-200 dark:border-slate-800
                    pt-3 space-y-3"
                  >
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-500">
                        Annual Coupon
                      </span>

                      <span className="font-semibold">
                        {money(annualCoupon)}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-sm text-slate-500">
                        Principal at Maturity
                      </span>

                      <span className="font-semibold">{money(invested)}</span>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <p className="text-slate-500 text-center py-16">
              Enter valid values to calculate returns.
            </p>
          )}
        </div>
      </div>

      {/* Disclaimer */}

      <div
        className="flex items-start gap-3
        border border-slate-200 dark:border-slate-800
        bg-slate-100 dark:bg-slate-800
        rounded-xl p-5"
      >
        <Info size={22} className="text-slate-500 shrink-0" />

        <div>
          <h3 className="font-semibold">Educational Disclaimer</h3>

          <p
            className="text-sm text-slate-500
            dark:text-slate-400 mt-2"
          >
            SpendWise provides financial education and illustrative calculations
            only. It does not provide personalized investment advice, guarantee
            returns or execute investments. Calculations exclude taxes, fees and
            penalties. Actual returns depend on the institution, instrument and
            applicable terms.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Investment;
