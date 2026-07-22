# ConsoleConnect - Game Console Internet Troubleshooting Chatbot

ConsoleConnect is a simple customer service chatbot prototype for guiding a player through a game console internet connection problem. The goal is to make the flow feel less like a rigid checklist and more like a helpful support rep who understands that the customer just wants to get back into the game.

## Scenario

**Task 3: Guiding a customer through a simple technical troubleshooting process**

Customer issue: **"My gaming console will not connect to the internet."**

The bot supports PlayStation, Xbox, Nintendo Switch, and other consoles without relying on exact brand-specific menus. It asks a small number of diagnostic questions, branches based on the customer's answers, and prepares a support summary if the issue cannot be resolved.

## Design approach

The conversation is built around three ideas:

1. **Start with empathy, then diagnose.** The bot acknowledges frustration before asking technical questions.
2. **Separate console issues from home-network issues early.** Asking whether other devices can connect prevents the user from doing unnecessary console steps when the router is the real issue.
3. **Recover gracefully from messy inputs.** Customers often say things like "idk," "Fortnite is broken," or "this is trash." The bot redirects without making them feel wrong.

## Conversation flow

See [`flowchart.md`](flowchart.md) for the full Mermaid decision tree.

High-level flow:

```text
Select console
  -> describe symptom
  -> check if other Wi-Fi devices work
      -> console branch: run network test, reconnect Wi-Fi, check app/game
      -> router branch: check lights, power-cycle modem/router
      -> unsure branch: coach customer through quick phone Wi-Fi test
  -> confirm whether fixed
      -> close successfully or escalate with a prepared summary
```

## Error handling examples

### 1. Customer is unsure

**Bot:** Can another device on the same Wi-Fi get online?  
**Customer:** idk  
**Bot:** No problem. Quick way to check: on your phone, turn off cellular data, stay on Wi-Fi, and open any webpage. Does it load?

### 2. Customer gives an off-path game complaint

**Bot:** What is the main symptom?  
**Customer:** Fortnite is cooked  
**Bot:** We can check Fortnite, but first I want to confirm whether the console itself is online. That keeps us from chasing the wrong issue.

### 3. Customer is frustrated

If the customer uses frustrated language, the bot briefly acknowledges it and continues the current step instead of restarting the flow.

## Technical implementation

- `index.html` - app layout
- `styles.css` - responsive chat UI and support summary panel
- `app.js` - state machine, input parsing, recovery prompts, and demo modes
- `flowchart.md` - decision tree
- `screenshots/` - screenshots for the README and presentation

The prototype uses plain HTML, CSS, and JavaScript so it can run locally without a build step.

## How to run

1. Download or clone this repository.
2. Open `index.html` in a browser.
3. Start with one of the quick replies, or type a response like:
   - `Xbox`
   - `Other devices work`
   - `idk`
   - `Fortnite is cooked`

No installation is required.

## Demo URLs

These optional query strings preload sample conversations:

- `index.html?demo=mid` - shows the console-specific troubleshooting path
- `index.html?demo=error` - shows unexpected-input recovery

## What I would improve with more time

- Add real console-specific instructions for PlayStation, Xbox, and Nintendo Switch.
- Connect to service status APIs to check platform outages and game outages.
- Save completed support summaries to a ticketing system.
- Add multilingual support and accessibility testing with screen readers.
