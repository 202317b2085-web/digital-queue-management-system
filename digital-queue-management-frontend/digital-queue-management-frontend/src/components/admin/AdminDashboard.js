import React, { useState, useEffect, useCallback, useMemo } from "react";
import "./AdminDashboard.css";
import adminBg from "../../assets/backgrounds/AdminDashboard-bg.png";
import { useWebSocket } from "../../hooks/useWebSocket";
import { useNotification } from "../../hooks/useNotification";
import { adminService } from "../../services/adminService";
import sampleQueues from "../../data/sampleAdminQueues.json";
import { useRefresh } from "../../contexts/RefreshContext";
import { useNavigate } from "react-router-dom";

export const AdminDashboard = () => {
  const [queues, setQueues] = useState([]);
  const [showMenu, setShowMenu] = useState(false);
  const [rebalancing, setRebalancing] = useState(false);
  const [stats, setStats] = useState({
    totalQueues: 0,
    totalWaiting: 0,
    efficiency: 0,
    avgWaitTime: 0,
    busiest: null,
    least: null,
    completedToday: 0,
  });
  const { showNotification } = useNotification();

  // Fetch queue data (manual refresh only)
  const fetchQueues = useCallback(async () => {
    try {
      const response = await adminService.getAllQueues();
      const data = response.data || [];
      const finalData = data.length === 0 ? sampleQueues : data;
      const allowedCounters = new Set([1, 2, 3]);
      const filtered = finalData.filter((q) => {
        const c =
          q.counter === null || q.counter === undefined
            ? null
            : Number(q.counter);
        return c !== null && !Number.isNaN(c) && allowedCounters.has(c);
      });
      setQueues(filtered);
      updateStats(filtered);
    } catch (error) {
      showNotification("Failed to load queues", "error");
    }
  }, [showNotification]);

  useEffect(() => {
    fetchQueues();
  }, [fetchQueues]);

  // register with global refresh so Navbar button can trigger this
  const refresh = useRefresh();
  const navigate = useNavigate();
  useEffect(() => {
    const unregister = refresh.register(fetchQueues);
    return () => unregister();
  }, [refresh, fetchQueues]);

  // WebSocket updates
  useWebSocket("/topic/branch.1.queue", (message) => {
    if (message.action === "REBALANCE_MOVE") {
      showNotification(
        `Token moved from Counter ${message.from} to ${message.to}`,
        "info"
      );
    }
  });

  const updateStats = (queueData) => {
    // Compute stats from backend data only
    const waiting = queueData.filter(
      (q) => String(q.status).toUpperCase() === "WAITING"
    ).length;
    const active = queueData.filter(
      (q) => String(q.status).toUpperCase() === "ACTIVE"
    ).length;
    const efficiency =
      queueData.length > 0
        ? Math.max(0, Math.round((active / queueData.length) * 100))
        : 0;

    // aggregate queue lengths by counter
    const lengthsByCounter = queueData.reduce((acc, q) => {
      const key = q.counter || "Unknown";
      acc[key] = (acc[key] || 0) + (Number(q.queueLength) || 0);
      return acc;
    }, {});

    // Determine busiest/least counter names
    const counters = Object.keys(lengthsByCounter);
    let busiest = null;
    let least = null;
    if (counters.length > 0) {
      busiest = counters.reduce((a, b) =>
        lengthsByCounter[a] >= lengthsByCounter[b] ? a : b
      );
      least = counters.reduce((a, b) =>
        lengthsByCounter[a] <= lengthsByCounter[b] ? a : b
      );
    }

    const completedToday = queueData.filter(
      (q) => String(q.status).toUpperCase() === "COMPLETED"
    ).length;
    // Calculate average wait time from backend data if available
    const avgWaitTimes = queueData
      .map((q) => Number(q.waitTime))
      .filter((t) => !isNaN(t));
    const avgWaitTime =
      avgWaitTimes.length > 0
        ? Math.round(
            avgWaitTimes.reduce((a, b) => a + b, 0) / avgWaitTimes.length
          )
        : 0;

    setStats({
      totalQueues: queueData.length,
      totalWaiting: waiting,
      efficiency,
      avgWaitTime,
      busiest,
      least,
      completedToday,
    });
  };

  // helper to get total queue length for a specific counter
  const getCounterLength = (counterName) => {
    return queues
      .filter((q) => q.counter === counterName)
      .reduce((s, q) => s + (Number(q.queueLength) || 0), 0);
  };

  // Aggregate queues by counter so the table shows one row per counter
  const aggregatedQueues = useMemo(() => {
    const map = new Map();
    queues.forEach((q) => {
      const key =
        q.counter === null || q.counter === undefined
          ? "Unknown"
          : String(q.counter);
      const existing = map.get(key) || {
        counter: key,
        queueLength: 0,
        tokens: [],
      };
      const len = Number(q.queueLength || q.queueLen || 0) || 0;
      existing.queueLength += len;
      existing.tokens.push(q);
      map.set(key, existing);
    });

    // Convert to array and pick a representative token/status per counter
    return Array.from(map.values())
      .map((item) => {
        // prefer ACTIVE token as representative, then WAITING, then any
        let rep =
          item.tokens.find(
            (t) => String(t.status).toUpperCase() === "ACTIVE"
          ) ||
          item.tokens.find(
            (t) => String(t.status).toUpperCase() === "WAITING"
          ) ||
          item.tokens[0] ||
          {};
        return {
          counter: item.counter,
          tokenNumber: rep.tokenNumber || rep.token || "-",
          status: rep.status || "-",
          queueLength: item.queueLength || 0,
        };
      })
      .sort((a, b) => {
        // sort by numeric counter when possible
        const na = Number(a.counter);
        const nb = Number(b.counter);
        if (!isNaN(na) && !isNaN(nb)) return na - nb;
        return String(a.counter).localeCompare(String(b.counter));
      });
  }, [queues]);

  const handleRebalance = async () => {
    if (!window.confirm("Trigger manual rebalance now?")) return;
    try {
      setRebalancing(true);
      await adminService.triggerManualRebalance();
      // refresh registered components
      try {
        await refresh.triggerRefresh();
      } catch (e) {
        /* ignore */
      }
      showNotification("Queues rebalanced successfully!", "success");
    } catch (error) {
      console.error("rebalance failed", error);
      showNotification("Failed to rebalance queues", "error");
    } finally {
      setTimeout(() => setRebalancing(false), 400);
    }
  };

  return (
    <div
      className="admin-dashboard bg-gray-50 min-h-screen"
      style={{
        backgroundImage: `url(${adminBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Header: Brand + Admin title + Actions */}
      <div className="site-header bg-white border-b border-gray-200 px-8 py-4">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold text-gray-800">
            Digital Queue Management
          </h1>
          <div className="flex items-center gap-3">
            <button
              className="text-xl text-gray-600 hover:text-gray-800"
              onClick={() => window.location.reload()}
              title="Refresh"
            >
              🔄 Refresh
            </button>
            {/* <button
              className="flex items-center gap-2 text-gray-700 hover:text-gray-900 font-medium px-3 py-2 rounded hover:bg-gray-100"
              onClick={() => window.location.href = '/admin/profile'}
              title="Profile"
            >
              <span>👤</span>
              <span>Dhanusri</span>
            </button> */}
          </div>
        </div>

        {/* Admin Dashboard title - left aligned */}
        <div className="mb-4 admin-title-wrap">
          <h2 className="text-xl font-semibold text-gray-800">
            ADMIN DASHBOARD
          </h2>
        </div>

        {/* Admin nav row beneath header */}
        <div className="mt-4 flex flex-wrap gap-3 admin-nav">
          <button
            onClick={() => (window.location.href = "/admin/dashboard")}
            className="bg-transparent text-gray-700 hover:text-gray-900 px-3 py-2 rounded font-medium"
          >
            📊 Dashboard
          </button>
          <button
            onClick={() =>
              (window.location.href = "/admin/queue-status-analytics")
            }
            className="bg-transparent text-gray-700 hover:text-gray-900 px-3 py-2 rounded font-medium"
          >
            📈 Queue Status & Analytics
          </button>
          <button
            onClick={() => (window.location.href = "/admin/queue-rebalancing")}
            className="bg-transparent text-gray-700 hover:text-gray-900 px-3 py-2 rounded font-medium"
          >
            🔄 Queue Rebalancing
          </button>
          <button
            onClick={() => (window.location.href = "/admin/token-history")}
            className="bg-transparent text-gray-700 hover:text-gray-900 px-3 py-2 rounded font-medium"
          >
            🧾 Token History
          </button>
          <button
            onClick={() => (window.location.href = "/admin/branches")}
            className="bg-transparent text-gray-700 hover:text-gray-900 px-3 py-2 rounded font-medium"
          >
            🏢 Branches
          </button>
          <button
            onClick={() => (window.location.href = "/admin/users")}
            className="bg-transparent text-gray-700 hover:text-gray-900 px-3 py-2 rounded font-medium"
          >
            👥 Users
          </button>
          <button
            onClick={() => (window.location.href = "/admin/services")}
            className="bg-transparent text-gray-700 hover:text-gray-900 px-3 py-2 rounded font-medium"
          >
            🛎️ Services
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8 main-content">
        {/* System Overview Section */}
        <div className="mb-8">
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            SYSTEM OVERVIEW
          </h2>
          <div className="system-overview-card bg-white rounded border border-gray-300 p-6">
            <div className="space-y-4">
              <div className="flex items-center text-lg">
                <span className="font-semibold w-40">Queues </span>
                <span className="mx-2">- </span>
                <span className="font-bold">{stats.totalQueues}</span>
              </div>
              <div className="flex items-center text-lg">
                <span className="font-semibold w-40">Waiting </span>
                <span className="mx-2">- </span>
                <span className="font-bold">{stats.totalWaiting}</span>
              </div>
              <div className="flex items-center text-lg">
                <span className="font-semibold w-40">Efficiency </span>
                <span className="mx-2">- </span>
                <span className="font-bold">{stats.efficiency}%</span>
              </div>
              <div className="flex items-center text-lg">
                <span className="font-semibold w-40">Avg Wait </span>
                <span className="mx-2">- </span>
                <span className="font-bold">{stats.avgWaitTime} min</span>
              </div>
              <div className="flex items-center text-lg">
                <span className="font-semibold w-40">Busiest </span>
                <span className="mx-2">- </span>
                <span className="font-bold">
                  {stats.busiest
                    ? `${stats.busiest} - ${getCounterLength(
                        stats.busiest
                      )} customer`
                    : "-"}
                </span>
              </div>
              <div className="flex items-center text-lg">
                <span className="font-semibold w-40">Least </span>
                <span className="mx-2">- </span>
                <span className="font-bold">
                  {stats.least
                    ? `${stats.least} - ${getCounterLength(
                        stats.least
                      )} customer`
                    : "-"}
                </span>
              </div>
              <div className="flex items-center text-lg">
                <span className="font-semibold w-40">Completed </span>
                <span className="mx-2">- </span>
                <span className="font-bold">
                  Today - {stats.completedToday}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Queue Status Table Section */}
        <div className="mb-8">
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            QUEUE STATUS TABLE
          </h2>
          <div className="queue-table-wrapper bg-white rounded border border-gray-300 overflow-hidden">
            <table
              className="queue-table w-full"
              style={{ borderCollapse: "separate", borderSpacing: 0 }}
            >
              <thead className="bg-gray-50">
                <tr>
                  <th
                    className="px-6 py-4 text-center font-semibold border-b border-gray-200"
                    style={{ minWidth: 110 }}
                  >
                    Counter
                  </th>
                  <th
                    className="px-6 py-4 text-center font-semibold border-b border-gray-200"
                    style={{ minWidth: 280 }}
                  >
                    Token
                  </th>
                  <th
                    className="px-6 py-4 text-center font-semibold border-b border-gray-200"
                    style={{ minWidth: 160 }}
                  >
                    Status
                  </th>
                  <th
                    className="px-6 py-4 text-center font-semibold border-b border-gray-200"
                    style={{ minWidth: 160 }}
                  >
                    Queue Length
                  </th>
                </tr>
              </thead>
              <tbody>
                {aggregatedQueues.length > 0 ? (
                  aggregatedQueues.slice(0, 12).map((queue, index) => (
                    <tr
                      key={queue.counter}
                      className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                    >
                      <td className="px-6 py-4 text-sm font-semibold text-gray-800 align-middle text-center">
                        {queue.counter || "-"}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700 font-mono align-middle text-center">
                        {queue.tokenNumber || "-"}
                      </td>
                      <td className="px-6 py-4 text-center align-middle">
                        <span
                          className={`status-badge inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-semibold text-white ${
                            String(queue.status).toUpperCase() === "ACTIVE"
                              ? "bg-green-500"
                              : String(queue.status).toUpperCase() ===
                                "COMPLETED"
                              ? "bg-emerald-500"
                              : String(queue.status).toUpperCase() === "WAITING"
                              ? "bg-yellow-500"
                              : String(queue.status).toUpperCase() === "HOLD"
                              ? "bg-orange-500"
                              : "bg-gray-500"
                          }`}
                          style={{ minWidth: 88 }}
                        >
                          {String(queue.status).toUpperCase() || "-"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700 align-middle text-center">
                        {queue.queueLength} customers
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="4"
                      className="px-6 py-8 text-center text-gray-500"
                    >
                      No queue data available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 actions">
          <button
            onClick={handleRebalance}
            disabled={rebalancing}
            className="btn-primary"
          >
            {rebalancing ? "Rebalancing..." : "MANUAL REBALANCE"}
          </button>
          <button
            onClick={() => navigate("/admin/token-history")}
            className="btn-secondary"
          >
            VIEW HISTORY
          </button>
          <button
            onClick={() => navigate("/admin/settings")}
            className="btn-primary"
          >
            SETTINGS
          </button>
        </div>
      </div>
    </div>
  );
};
