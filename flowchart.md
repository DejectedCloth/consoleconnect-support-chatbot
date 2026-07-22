# ConsoleConnect Conversation Flow

```mermaid
flowchart TD
  A[Start: greet with empathy] --> B[Ask console type]
  B --> C[Ask main symptom]
  C --> D{Can another device on same Wi-Fi get online?}
  D -->|Yes| E[Console-specific branch]
  D -->|No| F[Home-network branch]
  D -->|Not sure| G[Coach user to test phone on Wi-Fi]
  G --> D
  E --> H{Console network test result}
  H -->|Connected| I[Game/app/service branch]
  H -->|Failed| J[Forget Wi-Fi and reconnect]
  H -->|Cannot find Wi-Fi| K[Move closer / scan / 2.4 vs 5 GHz]
  H -->|Not sure| L[Explain where to find network test]
  L --> H
  F --> M{Router/modem lights}
  M -->|Normal| N[Power-cycle router]
  M -->|Red/blinking| O[Restart modem first, then router]
  M -->|Not nearby| P[Give delayed router check instructions]
  I --> Q{Fixed?}
  J --> Q
  K --> Q
  N --> Q
  O --> Q
  P --> Q
  Q -->|Yes| R[Close with concise support note]
  Q -->|No| S[Try Ethernet / final isolation]
  S --> T{Wired works?}
  T -->|Yes| U[Wi-Fi-specific recommendation]
  T -->|No / cannot try| V[Escalate with prepared summary]
```
