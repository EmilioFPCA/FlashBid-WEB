import { Client } from '@stomp/stompjs';
import { auth } from '../state/auth.js';

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8080/ws';

/**
 * Crea un cliente STOMP sobre WebSocket nativo conectado a Spring Boot (/ws)
 * y se suscribe automáticamente al canal indicado.
 *
 * @param {string} topic - Ej. '/topic/auctions' o '/topic/auctions/1'
 * @param {(event: object) => void} onEvent - Callback ejecutado al recibir un JSON
 * @returns {Client} instancia del cliente STOMP (llamar a .deactivate() al salir)
 */
export function subscribeToTopic(topic, onEvent) {
  const client = new Client({
    brokerURL: WS_URL,
    connectHeaders: auth.getAuthHeaders(),
    reconnectDelay: 5000,
    onConnect: () => {
      client.subscribe(topic, (message) => {
        try {
          const payload = JSON.parse(message.body);
          onEvent(payload);
        } catch (err) {
          console.error('Error al parsear evento WebSocket:', err);
        }
      });
    },
    onStompError: (frame) => {
      console.error('Error STOMP:', frame.headers['message']);
    },
  });

  client.activate();
  return client;
}

export const wsService = {
  subscribeToCatalog(onEvent) {
    return subscribeToTopic('/topic/auctions', onEvent);
  },

  subscribeToAuction(auctionId, onEvent) {
    return subscribeToTopic(`/topic/auctions/${auctionId}`, onEvent);
  },

  subscribeToWallet(userId, onEvent) {
    return subscribeToTopic(`/topic/users/${userId}/wallet`, onEvent);
  },
};
