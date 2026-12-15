# Security checklist

- Use only your own Pager and explicitly authorized networks.
- Keep the bridge on a trusted LAN; never port-forward it to the internet.
- Set a strong `BRIDGE_API_KEY`.
- Prefer SSH public-key authentication. Protect the private key and `.env`.
- Do not use the bridge as a general-purpose shell. It intentionally exposes only fixed read-only commands.
- The initial app inventory is manual/demo data; it does not claim to discover all network clients.
- The offline Marathi Copilot is rule-based, not a full local LLM.
- Do not store captured credentials, handshakes, or personal data in this project.
