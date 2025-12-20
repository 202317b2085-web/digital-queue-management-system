import React from 'react';
import { queueService } from '../../services/queueService';

const QueuePreview = ({ tokens = [] }) => {
  return (
    <div>
      <h3 className="font-semibold mb-2">Pending Tokens</h3>
      <div className="grid gap-2">
        {tokens.length === 0 && <div>No pending tokens</div>}
        {tokens.map(t => (
          <div key={t.tokenNumber} className="p-2 border rounded">
            <div className="font-bold">{t.tokenNumber}</div>
            <div className="text-sm">Service: {t.serviceName || t.service}</div>
            <div className="text-sm text-gray-600">
              Waiting since: {queueService.formatTimestamp(t.createdAt)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default QueuePreview;

