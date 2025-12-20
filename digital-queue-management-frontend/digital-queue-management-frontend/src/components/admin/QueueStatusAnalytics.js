import React, { useEffect, useState, useCallback } from "react";
import { adminService } from "../../services/adminService";
import { useRefresh } from "../../contexts/RefreshContext";
import { useNavigate } from "react-router-dom";
import { useNotification } from "../../hooks/useNotification";
import "./QueueStatusAnalytics.css";
import adminBg from "../../assets/backgrounds/AdminDashboard-bg.png";

const QueueStatusAnalytics = () => {
  const [queues, setQueues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("visualization");
  const [recharts, setRecharts] = useState(null);
  const [chartsLoaded, setChartsLoaded] = useState(false);

  // Removed auto-refresh. Fetch data only on mount or manual refresh.
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await adminService.getAllQueues();
      const data = response.data || [];
      const allowed = new Set([1, 2, 3]);
      const filtered = (data || [])
        .filter((q) => {
          const c =
            q.counter === null || q.counter === undefined
              ? null
              : Number(q.counter);
          return c !== null && !Number.isNaN(c) && allowed.has(c);
        })
        .map((q) => ({ ...q, counter: Number(q.counter) }));
      setQueues(filtered);
      setError(null);
    } catch (err) {
      setError("Failed to load queue data");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Load Recharts library on component mount
  useEffect(() => {
    const loadRecharts = async () => {
      try {
        const mod = await import("recharts");
        setRecharts(mod);
        setChartsLoaded(true);
      } catch (err) {
        console.warn("Recharts not available:", err);
        setChartsLoaded(false);
      }
    };
    loadRecharts();
  }, []);

  // register refresh handler
  const { register } = useRefresh();
  useEffect(() => {
    const unregister = register(fetchData);
    return () => unregister();
  }, [register, fetchData]);

  // Configuration: fixed ceiling for normalization (display ceiling)
  const DISPLAY_CEILING = 20; // changeable: expected capacity per counter

  // Inline SVG bar component: renders a horizontal bar proportional to value/ceiling
  // Shows a percent label and has accessible title/aria-label
  const InlineBar = ({
    value = 0,
    ceiling = DISPLAY_CEILING,
    width = 220,
    height = 12,
    showPercent = true,
  }) => {
    const v = Math.max(0, Number(value) || 0);
    const c = Math.max(1, Number(ceiling) || DISPLAY_CEILING);
    const pct = Math.max(0, Math.min(1, v / c));
    const fillW = Math.round(pct * width);
    const percentText = `${Math.round(pct * 100)}%`;
    const titleText = `Queue ${v} of ${c} (${percentText})`;

    return (
      <div
        className="inline-flex items-center gap-3"
        style={{ alignItems: "center" }}
      >
        <svg
          role="img"
          aria-label={titleText}
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="inline-block align-middle"
        >
          <title>{titleText}</title>
          <rect
            x="0"
            y="0"
            width={width}
            height={height}
            rx={4}
            fill="#e5e7eb"
          />
          <rect
            x="0"
            y="0"
            width={fillW}
            height={height}
            rx={4}
            fill="#2563eb"
          />
        </svg>
        {showPercent && (
          <div className="text-sm text-gray-700 font-medium" aria-hidden>
            {v} ({percentText})
          </div>
        )}
      </div>
    );
  };

  // Optional dynamic Recharts component: will be loaded on demand when user clicks the "Use Chart Library" button
  const [useChartLib, setUseChartLib] = useState(false);
  const [chartModule, setChartModule] = useState(null);
  const [chartError, setChartError] = useState(null);
  const [rebalanceLoading, setRebalanceLoading] = useState(false);
  const [autoEnabled, setAutoEnabled] = useState(false);
  const [autoToggleLoading, setAutoToggleLoading] = useState(false);

  const refresh = useRefresh();
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const loadChartLib = async () => {
    setChartError(null);
    if (chartsLoaded) {
      setUseChartLib(true);
      return;
    }
    try {
      const mod = await import("recharts");
      setChartModule(mod);
      setRecharts(mod);
      setUseChartLib(true);
      setChartsLoaded(true);
    } catch (err) {
      console.warn("Recharts import failed", err);
      setChartError(
        "Recharts not installed. Run `npm install recharts` to enable chart library."
      );
      setUseChartLib(false);
    }
  };

  // Find overloaded counter
  // Aggregate queues by counter to avoid duplicate rows when API returns many records
  const aggregatedQueues = React.useMemo(() => {
    const map = new Map();
    queues.forEach((q) => {
      const key = q.counter || "Unknown";
      if (!map.has(key)) {
        // clone to avoid mutating source
        map.set(key, { counter: key, queueLength: q.queueLength || 0 });
      } else {
        // keep the maximum length observed for that counter
        const existing = map.get(key);
        existing.queueLength = Math.max(
          existing.queueLength || 0,
          q.queueLength || 0
        );
        map.set(key, existing);
      }
    });
    return Array.from(map.values());
  }, [queues]);

  const maxQueue = Math.max(
    ...aggregatedQueues.map((q) => q.queueLength || 0),
    0
  );
  const overloaded = aggregatedQueues.find(
    (q) => q.queueLength === maxQueue && maxQueue > 0
  );

  // Load auto-rebalance status on mount
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const resp = await adminService.getRebalancingStatus();
        if (!mounted) return;
        const status = resp?.data || resp || {};
        setAutoEnabled(Boolean(status.isAutoEnabled));
      } catch (e) {
        // ignore
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleRebalanceNow = async () => {
    if (!window.confirm("Trigger immediate rebalance now?")) return;
    setRebalanceLoading(true);
    try {
      await adminService.triggerManualRebalance();
      try {
        await refresh.triggerRefresh();
      } catch (e) {
        /* ignore */
      }
      showNotification("Rebalance triggered", "success");
    } catch (err) {
      console.error("Rebalance failed", err);
      showNotification("Failed to trigger rebalance", "error");
    } finally {
      setRebalanceLoading(false);
    }
  };

  const handleToggleAutoMode = async () => {
    const newVal = !autoEnabled;
    setAutoToggleLoading(true);
    try {
      const resp = await adminService.setAutoRebalance(newVal);
      const msg =
        resp?.data ||
        resp ||
        `Auto rebalance ${newVal ? "enabled" : "disabled"}`;
      setAutoEnabled(newVal);
      // trigger global refresh and refresh local data
      try {
        await refresh.triggerRefresh();
      } catch (e) {
        /* ignore */
      }
      try {
        await fetchData();
      } catch (e) {
        /* ignore */
      }
      showNotification(String(msg), "success");
    } catch (err) {
      // Provide detailed error feedback
      console.error("Failed to update auto rebalance", err);
      const msg =
        err?.response?.data?.message ||
        err?.response?.data ||
        err?.message ||
        "Failed to update auto rebalance";
      showNotification(String(msg), "error");
    } finally {
      setAutoToggleLoading(false);
    }
  };

  const handleAutoRebalanceSuggestion = async () => {
    setRebalanceLoading(true);
    try {
      await adminService.triggerRebalance();
      try {
        await refresh.triggerRefresh();
      } catch (e) {
        /* ignore */
      }
      showNotification("Auto rebalance started", "success");
    } catch (err) {
      console.error("Auto rebalance failed", err);
      showNotification("Failed to start auto rebalance", "error");
    } finally {
      setRebalanceLoading(false);
    }
  };

  return (
    <div
      className="queue-status-analytics-root"
      style={{
        backgroundImage: `linear-gradient(rgba(6,15,30,0.6), rgba(6,15,30,0.6)), url(${adminBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        minHeight: "100vh",
      }}
    >
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Queue Status & Analytics</h1>
        <div className="controls">
          <button onClick={() => navigate("/admin")} className="btn btn-ghost">
            Back to Dashboard
          </button>
        </div>
      </div>
      <div className="mb-4 flex items-center gap-4">
        {chartError && <div className="text-sm text-red-600">{chartError}</div>}
      </div>
      {/* Navigation tabs */}
      <div className="mb-4">
        <div
          className="inline-flex rounded-md shadow-sm width: 1200px"
          role="tablist"
          aria-label="Queue analytics tabs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "visualization"}
            onClick={() => setActiveTab("visualization")}
          >
            REAL-TIME QUEUE VISUALIZATION
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "bar"}
            onClick={() => setActiveTab("bar")}
          >
            QUEUE LENGTH BY COUNTER (Bar Chart)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "imbalance"}
            onClick={() => setActiveTab("imbalance")}
          >
            IMBALANCE ALERT
          </button>
        </div>
      </div>

      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div className="text-red-500">{error}</div>
      ) : (
        <>
          {/* Visualization Tab */}
          {activeTab === "visualization" && (
            <>
              <h2 className="text-lg font-semibold mb-4">
                REAL-TIME QUEUE VISUALIZATION
              </h2>
              <div className="mb-6 overflow-x-auto">
                <table className="w-full bg-white border rounded table-fixed">
                  <thead>
                    <tr className="bg-gray-100">
                      <th
                        className="px-4 py-2 text-center font-semibold"
                        style={{ width: "288px" }}
                      >
                        Counter
                      </th>
                      <th
                        className="px-4 py-2 text-center font-semibold"
                        style={{ width: "288px" }}
                      >
                        Visualization
                      </th>
                      <th
                        className="px-4 py-2 text-center font-semibold"
                        style={{ width: "288px" }}
                      >
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {aggregatedQueues.length === 0 && (
                      <tr>
                        <td
                          colSpan="3"
                          className="px-4 py-6 text-center text-gray-500"
                        >
                          No queue data
                        </td>
                      </tr>
                    )}
                    {aggregatedQueues.map((q, idx) => (
                      <tr
                        key={idx}
                        className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}
                      >
                        <td
                          className="px-4 py-2 text-center font-semibold"
                          style={{ width: "288px" }}
                        >
                          {q.counter || "Unknown"}
                        </td>
                        <td
                          className="px-4 py-2 text-center font-mono text-sm"
                          style={{ width: "288px" }}
                        >
                          <div
                            className="inline-block whitespace-pre overflow-x-auto"
                            style={{ maxWidth: "100%" }}
                          >
                            <InlineBar
                              value={q.queueLength || 0}
                              max={maxQueue}
                              width={240}
                              height={14}
                            />
                          </div>
                        </td>
                        <td
                          className="px-4 py-2 text-center text-sm text-gray-700"
                          style={{ width: "288px" }}
                        >
                          {q.queueLength > 0
                            ? `${q.queueLength} waiting`
                            : "IDLE (0)"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* Bar Chart Tab */}
          {activeTab === "bar" && (
            <>
              <div className="mb-6 overflow-x-auto bg-gray-50 rounded p-4">
                <h3 className="font-semibold mb-4">
                  QUEUE LENGTH BY COUNTER (Bar Chart)
                </h3>
                {aggregatedQueues.length === 0 ? (
                  <div className="text-gray-500">No queue data</div>
                ) : useChartLib && recharts ? (
                  <div style={{ width: "100%", height: 400 }}>
                    <recharts.BarChart
                      data={aggregatedQueues}
                      margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                    >
                      <recharts.CartesianGrid strokeDasharray="3 3" />
                      <recharts.Tooltip
                        formatter={(value) => `${value} tokens`}
                      />
                      <recharts.XAxis
                        dataKey="counter"
                        label={{
                          value: "Counter",
                          position: "insideBottomRight",
                          offset: -5,
                        }}
                      />
                      <recharts.YAxis
                        label={{
                          value: "Queue Length",
                          angle: -90,
                          position: "insideLeft",
                        }}
                      />
                      <recharts.Bar
                        dataKey="queueLength"
                        fill="#2563eb"
                        radius={[8, 8, 0, 0]}
                      />
                    </recharts.BarChart>
                  </div>
                ) : (
                  <table className="w-full bg-white border rounded table-fixed">
                    <thead>
                      <tr className="bg-gray-100">
                        <th
                          className="px-3 py-2 text-left font-semibold"
                          style={{ width: "25%" }}
                        >
                          Counter
                        </th>
                        <th
                          className="px-3 py-2 text-center font-semibold"
                          style={{ width: "60%" }}
                        >
                          Bar
                        </th>
                        <th
                          className="px-3 py-2 text-right font-semibold"
                          style={{ width: "15%" }}
                        >
                          Count
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {aggregatedQueues.map((q, idx) => (
                        <tr
                          key={idx}
                          className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}
                        >
                          <td className="px-3 py-2 text-left font-medium">
                            Ctr-{q.counter || "Unknown"}
                          </td>
                          <td className="px-3 py-2 text-center font-mono text-sm whitespace-nowrap overflow-x-auto">
                            <div style={{ letterSpacing: "-0.03em" }}>
                              <InlineBar
                                value={q.queueLength || 0}
                                max={maxQueue || 1}
                                width={260}
                                height={14}
                              />
                            </div>
                          </td>
                          <td className="px-3 py-2 text-right font-medium">
                            {q.queueLength || 0}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}

          {/* Imbalance Tab */}
          {activeTab === "imbalance" && (
            <>
              <h3 className="font-semibold mb-2">IMBALANCE ALERT</h3>
              {queues.length === 0 && (
                <div className="text-gray-500">No queue data</div>
              )}
              {overloaded ? (
                <div className="mb-4 text-yellow-700 font-semibold flex items-center gap-2">
                  <span>
                    ⚠️ IMBALANCE ALERT: Counter-{overloaded.counter} is
                    overloaded
                  </span>
                  <button
                    className="ml-4 px-3 py-1 bg-yellow-400 text-white rounded"
                    onClick={handleAutoRebalanceSuggestion}
                    disabled={rebalanceLoading}
                  >
                    {rebalanceLoading ? "Rebalancing..." : "AUTO REBALANCE"}
                  </button>
                </div>
              ) : (
                <div className="text-green-600 font-medium">
                  No imbalance detected
                </div>
              )}
            </>
          )}
          <div className="flex gap-3 mt-6">
            <button
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded"
              onClick={handleRebalanceNow}
              disabled={rebalanceLoading}
            >
              {rebalanceLoading ? "Rebalancing..." : "REBALANCE NOW"}
            </button>
            <button
              className={`flex items-center gap-2 ${
                autoEnabled
                  ? "bg-yellow-400 text-white"
                  : "bg-gray-200 text-gray-800"
              } font-bold py-2 px-4 rounded`}
              onClick={handleToggleAutoMode}
              disabled={autoToggleLoading}
              title={
                autoToggleLoading ? "Updating auto mode…" : "Toggle auto mode"
              }
            >
              {autoToggleLoading
                ? autoEnabled
                  ? "Turning OFF…"
                  : "Turning ON…"
                : autoEnabled
                ? "AUTO MODE ON"
                : "AUTO MODE"}
            </button>
            <button
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-6 rounded"
              onClick={() => navigate("/admin/settings")}
            >
              SETTINGS
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default QueueStatusAnalytics;
