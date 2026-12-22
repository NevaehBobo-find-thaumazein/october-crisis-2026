/* ==========================================================================
   Lightweight Real-Time Sync Bus for Static Hosting (GitHub Pages / Local)
   Combines:
   1. MQTT 3.1.1 over Secure WebSockets (WSS) — works across 4G/5G & Wi-Fi
   2. BroadcastChannel — instant fallback/companion for same-device tabs
   Zero external CDN dependencies. Pure Vanilla JS.
   ========================================================================== */

(function (global) {
  'use strict';

  const BROKERS = [
    'wss://broker.emqx.io:8084/mqtt',
    'wss://broker.hivemq.com:8884/mqtt'
  ];

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  function encodeVarInt(num) {
    const out = [];
    do {
      let byte = num % 128;
      num = Math.floor(num / 128);
      if (num > 0) byte |= 0x80;
      out.push(byte);
    } while (num > 0);
    return out;
  }

  function encodeUtf8Str(str) {
    const bytes = encoder.encode(str);
    const out = new Uint8Array(2 + bytes.length);
    out[0] = (bytes.length >> 8) & 0xff;
    out[1] = bytes.length & 0xff;
    out.set(bytes, 2);
    return out;
  }

  function concatArrays(arrays) {
    let total = 0;
    for (const a of arrays) total += a.length;
    const res = new Uint8Array(total);
    let offset = 0;
    for (const a of arrays) {
      res.set(a, offset);
      offset += a.length;
    }
    return res;
  }

  function buildPacket(headerByte, bodyParts) {
    const body = concatArrays(bodyParts);
    const remLen = new Uint8Array(encodeVarInt(body.length));
    const head = new Uint8Array([headerByte]);
    return concatArrays([head, remLen, body]);
  }

  function createSyncBus(roomCode, onStatus, onMessage) {
    const clientId = 'pogtv_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36).slice(-4);
    const prefix = `pogtv_oct2026/${roomCode}`;

    let ws = null;
    let brokerIdx = 0;
    let connected = false;
    let destroyed = false;
    let packetId = 1;
    let pingTimer = null;
    let reconnectTimer = null;
    const subscriptions = new Set();
    const pendingPublishes = [];
    const seenIds = new Set();

    // Same-origin BroadcastChannel companion (instant local multi-tab sync)
    let bc = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        bc = new BroadcastChannel(`pogtv_bc_${roomCode}`);
        bc.onmessage = (ev) => {
          const msg = ev.data;
          if (!msg || !msg.topic) return;
          deliver(msg.topic, msg.payload, msg.mid);
        };
      }
    } catch (e) {}

    function deliver(topic, payload, mid) {
      if (mid) {
        if (seenIds.has(mid)) return;
        seenIds.add(mid);
        if (seenIds.size > 300) {
          const first = seenIds.values().next().value;
          seenIds.delete(first);
        }
      }
      if (typeof onMessage === 'function') {
        onMessage(topic, payload);
      }
    }

    function sendRaw(bytes) {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(bytes);
      }
    }

    function sendConnect() {
      const varHead = new Uint8Array([
        0x00, 0x04, 0x4d, 0x51, 0x54, 0x54, // "MQTT"
        0x04, // MQTT 3.1.1
        0x02, // Clean session
        0x00, 0x3c // KeepAlive 60s
      ]);
      const cid = encodeUtf8Str(clientId);
      sendRaw(buildPacket(0x10, [varHead, cid]));
    }

    function sendSubscribe(fullTopic) {
      const pid = packetId++;
      if (packetId > 65000) packetId = 1;
      const pidBytes = new Uint8Array([(pid >> 8) & 0xff, pid & 0xff]);
      const tBytes = encodeUtf8Str(fullTopic);
      const qos = new Uint8Array([0x00]);
      sendRaw(buildPacket(0x82, [pidBytes, tBytes, qos]));
    }

    function sendPublish(fullTopic, payloadStr, retain) {
      const header = 0x30 | (retain ? 0x01 : 0x00);
      const tBytes = encodeUtf8Str(fullTopic);
      const pBytes = encoder.encode(payloadStr);
      sendRaw(buildPacket(header, [tBytes, pBytes]));
    }

    function handleIncoming(buffer) {
      const data = new Uint8Array(buffer);
      let idx = 0;

      while (idx < data.length) {
        const header = data[idx++];
        const type = header >> 4;

        // Decode variable-length remaining length
        let multiplier = 1;
        let remLen = 0;
        let byte = 0;
        do {
          if (idx >= data.length) return;
          byte = data[idx++];
          remLen += (byte & 0x7f) * multiplier;
          multiplier *= 128;
        } while ((byte & 0x80) !== 0);

        const end = idx + remLen;
        if (end > data.length) return;

        if (type === 2) {
          // CONNACK
          const returnCode = data[idx + 1];
          if (returnCode === 0) {
            connected = true;
            if (onStatus) onStatus('connected');

            subscriptions.forEach((t) => sendSubscribe(t));
            while (pendingPublishes.length > 0) {
              const item = pendingPublishes.shift();
              sendPublish(item.fullTopic, item.payloadStr, item.retain);
            }

            if (pingTimer) clearInterval(pingTimer);
            pingTimer = setInterval(() => {
              sendRaw(new Uint8Array([0xc0, 0x00]));
            }, 25000);
          }
        } else if (type === 3) {
          // PUBLISH
          const qos = (header >> 1) & 0x03;
          const topicLen = (data[idx] << 8) | data[idx + 1];
          const topicStart = idx + 2;
          const topicEnd = topicStart + topicLen;
          const fullTopic = decoder.decode(data.subarray(topicStart, topicEnd));

          let payloadStart = topicEnd;
          if (qos > 0) payloadStart += 2; // skip packet ID

          const rawText = decoder.decode(data.subarray(payloadStart, end));
          const subTopic = fullTopic.startsWith(prefix + '/')
            ? fullTopic.slice(prefix.length + 1)
            : fullTopic;

          try {
            const parsed = JSON.parse(rawText);
            deliver(subTopic, parsed.data !== undefined ? parsed.data : parsed, parsed._mid);
          } catch (e) {
            deliver(subTopic, rawText, null);
          }
        }

        idx = end;
      }
    }

    function connect() {
      if (destroyed) return;
      if (onStatus) onStatus('connecting');
      const url = BROKERS[brokerIdx % BROKERS.length];

      try {
        ws = new WebSocket(url, 'mqtt');
        ws.binaryType = 'arraybuffer';
      } catch (e) {
        scheduleReconnect();
        return;
      }

      const connectGuard = setTimeout(() => {
        if (!connected && ws && ws.readyState !== WebSocket.CLOSED) {
          try { ws.close(); } catch (e) {}
        }
      }, 6500);

      ws.onopen = () => {
        sendConnect();
      };

      ws.onmessage = (ev) => {
        clearTimeout(connectGuard);
        if (ev.data instanceof ArrayBuffer) {
          handleIncoming(ev.data);
        }
      };

      ws.onerror = () => {
        clearTimeout(connectGuard);
      };

      ws.onclose = () => {
        clearTimeout(connectGuard);
        connected = false;
        if (pingTimer) { clearInterval(pingTimer); pingTimer = null; }
        if (!destroyed) {
          if (onStatus) onStatus('reconnecting');
          brokerIdx = (brokerIdx + 1) % BROKERS.length;
          scheduleReconnect();
        }
      };
    }

    function scheduleReconnect() {
      if (destroyed) return;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(connect, 2500);
    }

    connect();

    return {
      roomCode,
      subscribe(subTopic) {
        const full = `${prefix}/${subTopic}`;
        subscriptions.add(full);
        if (connected) sendSubscribe(full);
      },
      publish(subTopic, data, retain = false) {
        const mid = clientId + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
        const fullTopic = `${prefix}/${subTopic}`;
        const envelope = JSON.stringify({ _mid: mid, data });

        // Broadcast locally for instant same-browser testing
        if (bc) {
          try { bc.postMessage({ topic: subTopic, payload: data, mid }); } catch (e) {}
        }

        if (connected) {
          sendPublish(fullTopic, envelope, retain);
        } else {
          // Keep latest retained state or queue recent pick
          if (retain) {
            for (let i = pendingPublishes.length - 1; i >= 0; i--) {
              if (pendingPublishes[i].fullTopic === fullTopic) pendingPublishes.splice(i, 1);
            }
          }
          pendingPublishes.push({ fullTopic, payloadStr: envelope, retain });
          if (pendingPublishes.length > 20) pendingPublishes.shift();
        }
      },
      destroy() {
        destroyed = true;
        if (pingTimer) clearInterval(pingTimer);
        if (reconnectTimer) clearTimeout(reconnectTimer);
        if (ws) { try { ws.close(); } catch (e) {} }
        if (bc) { try { bc.close(); } catch (e) {} }
      }
    };
  }

  global.SyncBus = { create: createSyncBus };
})(window);
