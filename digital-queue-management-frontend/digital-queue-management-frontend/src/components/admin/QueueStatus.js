import React from "react";
import adminBg from "../../assets/backgrounds/AdminDashboard-bg.png";

const QueueStatus = ({ queues = [] }) => {
  return (
    <div
      style={{
        backgroundImage: `url(${adminBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <h3 className="font-semibold mb-2">Queue Status</h3>
      <div className="grid gap-2">
        {queues.length === 0 && <div>No queue data</div>}
        {queues.map((q, idx) => (
          <div key={idx} className="p-2 border rounded flex justify-between">
            <div>
              <div className="font-bold">Counter {q.counter}</div>
              <div className="text-sm text-gray-600">Token {q.tokenNumber}</div>
            </div>
            <div className="self-center">
              <span
                className={`px-2 py-1 rounded text-white text-sm ${
                  q.status === "ACTIVE"
                    ? "bg-green-500"
                    : q.status === "WAITING"
                    ? "bg-yellow-500"
                    : "bg-gray-500"
                }`}
              >
                {q.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default QueueStatus;
