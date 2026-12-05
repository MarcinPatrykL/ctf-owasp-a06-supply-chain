const PRESETS = {
  gateway: {
    service: "api-gateway-eu",
    version: "2.4.1",
    rateLimit: { enabled: true, maxRequestsPerMin: 1200 },
    upstream: "http://10.24.18.12:8080"
  },
  rbac: {
    role: "devops-operator",
    permissions: ["deploy:staging", "logs:read", "metrics:view"],
    mfaRequired: true
  }
};

function loadPreset(type) {
  const textarea = document.getElementById('profile-input');
  textarea.value = JSON.stringify(PRESETS[type], null, 2);
}