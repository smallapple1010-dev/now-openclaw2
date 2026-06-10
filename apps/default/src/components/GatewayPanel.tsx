import React from 'react';

interface GatewayPanelProps {
  subdomain: string;
  token?: string;
}

export default function GatewayPanel({ subdomain, token }: GatewayPanelProps) {
  if (!subdomain) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          color: '#888',
          fontSize: 14,
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        Connect to a gateway first to access the native UI.
      </div>
    );
  }

  const base = `https://${subdomain}:8443`;
  const src = token ? `${base}?token=${encodeURIComponent(token)}` : base;

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <iframe
        src={src}
        title="OpenClaw Native UI"
        style={{
          width: '100%',
          height: '100%',
          border: 'none',
          display: 'block',
          flexGrow: 1,
        }}
        allow="same-origin"
        sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-downloads"
      />
    </div>
  );
}
