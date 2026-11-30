import { describe, expect, it, vi } from 'vitest';

import { createArduinoCloud } from '../src/connect';
import { MqttClient } from '../src/mqtt/MqttClient';
import { MqttConnectFn } from '../src/transport/MqttTransport';
import { utf8ToBase64 } from '../src/utils';

const base64url = (value: object) => utf8ToBase64(JSON.stringify(value)).replace(/=+$/, '');
const token = `${base64url({ typ: 'JWT', alg: 'HS256' })}.${base64url({ 'http://arduino.cc/id': 'user' })}.signature`;

/** Connects with `options` against a client that is connected at once, and returns the URL it was given. */
async function urlFor(options: object) {
  const client = { connected: true, on: () => client, once: () => client, end: () => client, subscribe: () => client };
  const mqttConnect = vi.fn<MqttConnectFn>(() => client as unknown as MqttClient);
  const connection = await createArduinoCloud({ mqttConnect }).connect({ token, ...options });
  connection.close();
  return mqttConnect.mock.calls[0]?.[0];
}

describe('connect broker url', () => {
  it('derives the user socket from the default domain', async () => {
    expect(await urlFor({})).toBe('wss://wss.iot.arduino.cc:8443/mqtt');
  });

  it('derives the user socket from a custom domain', async () => {
    expect(await urlFor({ domain: 'iot.oniudra.cc' })).toBe('wss://wss.iot.oniudra.cc:8443/mqtt');
  });
});
