import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function CryptoCasePage() {
  const [amount, setAmount] = useState(10000);
  const [cashPreference, setCashPreference] = useState(true);
  const [speed, setSpeed] = useState(70);
  const [liveMode, setLiveMode] = useState(true);
  const [progress, setProgress] = useState(35);
  const [selectedRoute, setSelectedRoute] = useState("ATM");
  const [activeSlide, setActiveSlide] = useState(0);
  const [graphPoint, setGraphPoint] = useState(null);

  const slides = [
    { title: "Проблема", text: "Обмен 10,000 USDT на наличные USD." },
    { title: "Маршрут", text: "P2P или OTC канал оптимален." },
    { title: "Наличные", text: "Криптомат или OTC выдача." },
    { title: "Резерв", text: "Курьерский fallback сценарий." },
  ];

  useEffect(() => {
    if (!liveMode) return;
    const t = setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : p + 5));
    }, 700);
    return () => clearInterval(t);
  }, [liveMode]);

  const estimatedFee = useMemo(
    () => (cashPreference ? amount * 0.065 : amount * 0.02),
    [amount, cashPreference]
  );

  const estimatedArrival =
    speed > 80 ? "Within hours" : speed > 50 ? "Same day" : "Up to 24h";

  /* ---------------- GRAPH LOGIC ---------------- */

  const graphData = useMemo(() => {
    const base = amount / 10000;
    const volatility = speed / 100;

    const modeFactor = {
      ATM: 0.6,
      P2P: 1.6,
      OTC: 0.3,
    }[selectedRoute];

    return [
      { x: 40, y: 190 - 30 * base * modeFactor },
      { x: 180, y: 140 - 60 * base * volatility },
      { x: 340, y: 100 - 90 * base * modeFactor },
      { x: 520, y: 60 - 120 * base },
    ];
  }, [amount, speed, selectedRoute]);

  const curvePath = useMemo(() => {
    const v = speed;
    const a = amount / 500;

    return `
      M0 190
      C80 ${190 - v}
      140 ${160 - a}
      200 ${140 - v}
      260 ${120 - a}
      320 ${100 - v}
      380 ${90 - a}
      440 ${80 - v}
      500 ${70 - a}
      560 ${60}
      600 ${50}
    `;
  }, [amount, speed]);

  /* ---------------- UI ---------------- */

  return (
    <div className="min-h-screen bg-black text-white p-6 relative overflow-hidden">

      {/* background */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-10 left-10 w-72 h-72 bg-emerald-500 blur-3xl rounded-full animate-pulse" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-cyan-500 blur-3xl rounded-full animate-pulse" />
      </div>

      <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-6 relative">

        {/* LEFT */}
        <div className="space-y-6">

          {/* CASE */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-zinc-900/70 border border-zinc-800 rounded-3xl p-6"
          >
            <h1 className="text-3xl font-bold">Кейс 14. Крипта</h1>

            <div className="mt-4">
              <h2 className="text-xl">{slides[activeSlide].title}</h2>

              <AnimatePresence mode="wait">
                <motion.p
                  key={activeSlide}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-zinc-300 text-sm min-h-[70px]"
                >
                  {slides[activeSlide].text}
                </motion.p>
              </AnimatePresence>

              <input
                type="range"
                min="0"
                max={slides.length - 1}
                value={activeSlide}
                onChange={(e) => setActiveSlide(Number(e.target.value))}
                className="w-full mt-3"
              />
            </div>
          </motion.div>

          {/* PARAMS */}
          <div className="bg-zinc-900/70 border border-zinc-800 rounded-3xl p-6">

            <h2 className="text-xl mb-4">Parameters</h2>

            <input
              type="range"
              min="1000"
              max="50000"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full"
            />

            <input
              type="range"
              min="0"
              max="100"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="w-full mt-3"
            />

            <div className="flex gap-2 mt-4">
              {["ATM", "P2P", "OTC"].map((r) => (
                <button
                  key={r}
                  onClick={() => setSelectedRoute(r)}
                  className={`px-3 py-2 rounded-xl ${
                    selectedRoute === r
                      ? "bg-cyan-500 text-black"
                      : "bg-zinc-800"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

          </div>
        </div>

        {/* RIGHT */}
        <div className="space-y-6">

          {/* ANALYTICS */}
          <div className="bg-zinc-900/70 border border-zinc-800 rounded-3xl p-6">

            <div className="flex justify-between">
              <h2 className="text-xl">Analytics</h2>

              <button
                onClick={() => setLiveMode(!liveMode)}
                className="px-3 py-1 bg-emerald-500 text-black rounded-lg"
              >
                {liveMode ? "LIVE" : "PAUSED"}
              </button>
            </div>

            <div className="text-sm mt-3">
              Fee: ${estimatedFee.toFixed(0)} | ETA: {estimatedArrival}
            </div>

            {/* progress */}
            <div className="h-3 bg-zinc-800 rounded-full mt-4 overflow-hidden">
              <motion.div
                animate={{ width: `${progress}%` }}
                className="h-full bg-emerald-500"
              />
            </div>

          </div>

          {/* GRAPH */}
          <div className="bg-zinc-900/70 border border-zinc-800 rounded-3xl p-6">

            <h2 className="mb-4">Liquidity Graph</h2>

            <div className="relative">

              <svg viewBox="0 0 600 240" className="w-full h-[220px]">

                <path
                  d={curvePath}
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="3"
                />

                {graphData.map((p, i) => (
                  <motion.circle
                    key={i}
                    cx={p.x}
                    cy={p.y}
                    r={selectedRoute === "P2P" ? 10 : 7}
                    fill="#22d3ee"
                    animate={{ cy: p.y }}
                    transition={{ type: "spring", stiffness: 120 }}
                    onMouseEnter={() => setGraphPoint(p)}
                    onMouseLeave={() => setGraphPoint(null)}
                  />
                ))}
              </svg>

              {/* tooltip */}
              <AnimatePresence>
                {graphPoint && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-2 right-2 bg-black border border-cyan-500 p-3 rounded-xl"
                  >
                    <div className="text-cyan-400 text-sm">
                      Node Data
                    </div>
                    <div className="text-lg font-bold">
                      {graphPoint.label}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}