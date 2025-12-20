import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

class WebSocketService {
  constructor() {
    this.stompClient = null;
    this.subscriptions = {};
    this.connected = false;
    this._connecting = false;
    this._pendingSubscriptions = [];
  }

  connect() {
    if (this.connected) {
      return Promise.resolve();
    }

    if (this._connecting) {
      // If a connect is already in progress, return a promise that resolves when connected
      return new Promise((resolve, reject) => {
        const check = () => {
          if (this.connected) return resolve();
          if (!this._connecting) return reject(new Error('WebSocket connect failed'));
          setTimeout(check, 50);
        };
        check();
      });
    }

    this._connecting = true;

    return new Promise((resolve, reject) => {
      try {
        const socket = new SockJS('http://localhost:8080/ws');
        this.stompClient = new Client({ webSocketFactory: () => socket, reconnectDelay: 5000 });

        this.stompClient.onConnect = () => {
          this.connected = true;
          this._connecting = false;
          console.log('WebSocket connected');
          // subscribe any pending subscriptions
          this._pendingSubscriptions.forEach(({ topic, callback }) => {
            try {
              this.subscribe(topic, callback);
            } catch (e) {
              console.error('Failed to subscribe pending topic', topic, e);
            }
          });
          this._pendingSubscriptions = [];
          resolve();
        };

        this.stompClient.onStompError = (error) => {
          console.error('WebSocket connection error:', error);
          this._connecting = false;
          this.connected = false;
          reject(error);
        };

        // handle lower-level websocket close/error to keep state accurate
        this.stompClient.onWebSocketClose = () => {
          this.connected = false;
          this._connecting = false;
          console.log('WebSocket underlying socket closed');
        };

        this.stompClient.onWebSocketError = (evt) => {
          console.error('WebSocket underlying error', evt);
        };

        this.stompClient.activate();
      } catch (err) {
        this._connecting = false;
        this.connected = false;
        reject(err);
      }
    });
  }

  disconnect() {
    if (this.stompClient && this.connected) {
      this.stompClient.deactivate().then(() => {
        this.connected = false;
        console.log('WebSocket disconnected');
      });
    }
  }

  subscribe(topic, callback) {
    // If not connected yet, queue the subscription to run once connected
    if (!this.stompClient || !this.connected) {
      console.warn('WebSocket not connected yet, queueing subscription for', topic);
      this._pendingSubscriptions.push({ topic, callback });
      return null;
    }

    try {
      const subscription = this.stompClient.subscribe(topic, (message) => {
        try {
          callback(JSON.parse(message.body));
        } catch (e) {
          console.error('Error handling websocket message for', topic, e);
        }
      });

      this.subscriptions[topic] = subscription;
      return subscription;
    } catch (err) {
      console.error('Failed to subscribe to topic', topic, err);
      return null;
    }
  }

  unsubscribe(topic) {
    // remove any queued pending subscription
    if (this._pendingSubscriptions && this._pendingSubscriptions.length) {
      this._pendingSubscriptions = this._pendingSubscriptions.filter((s) => s.topic !== topic);
    }

    if (this.subscriptions[topic]) {
      try {
        this.subscriptions[topic].unsubscribe();
      } catch (err) {
        console.warn('Error unsubscribing from', topic, err);
      }
      delete this.subscriptions[topic];
    }
  }

  send(destination, headers, body) {
    if (!this.stompClient || !this.connected) {
      console.error('WebSocket not connected, cannot send', destination);
      return;
    }

    try {
      this.stompClient.publish({ destination, body: JSON.stringify(body), headers });
    } catch (err) {
      console.error('Failed to send websocket message', destination, err);
    }
  }

  isConnected() {
    return this.connected;
  }
}

export const wsService = new WebSocketService();