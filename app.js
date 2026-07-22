const chatLog = document.getElementById('chatLog');
const form = document.getElementById('chatForm');
const input = document.getElementById('userInput');
const restartBtn = document.getElementById('restartBtn');

const ui = {
  pathLabel: document.getElementById('pathLabel'),
  progressBar: document.getElementById('progressBar'),
  summaryConsole: document.getElementById('summaryConsole'),
  summaryCause: document.getElementById('summaryCause'),
  summaryAction: document.getElementById('summaryAction'),
};

const state = {
  step: 'console',
  console: null,
  issue: null,
  networkScope: null,
  cause: 'Unknown',
  lastAction: 'No action yet',
  retryCount: 0,
  escalated: false,
};

const chipsByStep = {
  console: ['PlayStation', 'Xbox', 'Nintendo Switch', 'Other console'],
  issue: ['It will not connect online', 'Lag / random disconnects', 'Store or downloads fail', 'One game will not connect'],
  scope: ['Yes, other devices work', 'No, nothing works', 'I am not sure'],
  networkTest: ['Connected', 'Failed', 'Cannot find Wi-Fi', 'I am not sure'],
  fixed: ['Yes, it works now', 'No, still stuck'],
  routerLights: ['Lights look normal', 'Red or blinking lights', 'I am not near the router'],
  finalTry: ['Wired works', 'Wired does not work', 'I cannot try wired'],
};

const demoTranscripts = {
  mid: [
    ['bot', "Hey - I can help get your console back online. I’ll ask only what I need and keep a note of what we tried."],
    ['user', 'Xbox'],
    ['bot', 'Got it: Xbox. What is the main symptom?'],
    ['user', 'It will not connect online'],
    ['bot', 'That is annoying, especially when you just want to play. Quick split: can another device on the same Wi-Fi get online?'],
    ['user', 'Yes, other devices work'],
    ['bot', 'Good clue. Your home internet is probably okay, so I’ll focus on the console. Run the console network test from Network Settings. What result do you see?'],
    ['user', 'Failed'],
    ['bot', 'Thanks. That usually points to saved Wi-Fi details, signal, or DNS. First, forget the Wi-Fi network on the console, reconnect, and type the password slowly. Did that fix it?']
  ],
  error: [
    ['bot', "Hey - I can help get your console back online. I’ll ask only what I need and keep a note of what we tried."],
    ['user', 'Nintendo Switch'],
    ['bot', 'Got it: Nintendo Switch. What is the main symptom?'],
    ['user', 'Fortnite is cooked'],
    ['bot', 'We can check Fortnite, but first I want to confirm whether the console itself is online. That keeps us from chasing the wrong issue. Can another device on the same Wi-Fi get online?'],
    ['user', 'idk'],
    ['bot', 'No problem. Quick way to check: on your phone, turn off cellular data, stay on Wi-Fi, and open any webpage. Does it load?']
  ]
};

function addMessage(sender, text, chips = []) {
  const row = document.createElement('div');
  row.className = `message-row ${sender}`;
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.innerHTML = sanitize(text).replace(/\n/g, '<br>');
  row.appendChild(bubble);
  chatLog.appendChild(row);

  if (chips.length) {
    const chipWrap = document.createElement('div');
    chipWrap.className = 'chips';
    chips.forEach(label => {
      const button = document.createElement('button');
      button.className = 'chip';
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', () => handleUserMessage(label));
      chipWrap.appendChild(button);
    });
    chatLog.appendChild(chipWrap);
  }
  chatLog.scrollTop = chatLog.scrollHeight;
}

function sanitize(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function updateSidebar(progress = null, path = null) {
  ui.summaryConsole.textContent = state.console || 'Not selected';
  ui.summaryCause.textContent = state.cause;
  ui.summaryAction.textContent = state.lastAction;
  if (path) ui.pathLabel.textContent = path;
  if (progress !== null) ui.progressBar.style.width = `${progress}%`;
}

function normalize(text) {
  return text.toLowerCase().trim();
}

function isYes(text) { return /\b(yes|yeah|yep|works|working|connected|normal|fixed|load|loads)\b/i.test(text); }
function isNo(text) { return /\b(no|nope|not|still|failed|doesn'?t|cant|can't|cannot|nothing|red|blink|blinking)\b/i.test(text); }
function isUnsure(text) { return /\b(idk|i don't know|dont know|not sure|unsure|maybe|no idea|unknown)\b/i.test(text); }
function mentionsGameOnly(text) { return /\b(fortnite|cod|call of duty|2k|minecraft|roblox|gta|apex|warzone|game)\b/i.test(text); }
function soundsFrustrated(text) { return /\b(annoying|mad|angry|hate|stupid|trash|cooked|broken|wtf|damn)\b/i.test(text); }

function handleUserMessage(rawText) {
  const text = rawText.trim();
  if (!text) return;
  addMessage('user', text);
  input.value = '';
  route(text);
}

function route(text) {
  const t = normalize(text);

  if (soundsFrustrated(t) && state.step !== 'console') {
    addMessage('bot', "I get why that is frustrating. I’ll keep this short and stay with the next useful check instead of making you repeat everything.");
  }

  if (state.step === 'console') {
    if (/playstation|ps5|ps4/.test(t)) state.console = 'PlayStation';
    else if (/xbox|series x|series s|one/.test(t)) state.console = 'Xbox';
    else if (/switch|nintendo/.test(t)) state.console = 'Nintendo Switch';
    else if (/other|console|steam deck/.test(t)) state.console = 'Other console';
    else return recover("I can help with that, but first I need to know the console so I can word the steps correctly.", chipsByStep.console);

    state.step = 'issue';
    state.lastAction = 'Console identified';
    updateSidebar(24, `${state.console} selected`);
    return addMessage('bot', `Got it: ${state.console}. What is the main symptom?`, chipsByStep.issue);
  }

  if (state.step === 'issue') {
    state.issue = text;
    state.step = 'scope';
    state.lastAction = 'Symptom captured';
    updateSidebar(36, 'Finding scope');

    if (mentionsGameOnly(t)) {
      return addMessage('bot', "We can check that game, but first I want to confirm whether the console itself is online. That keeps us from chasing the wrong issue. Can another device on the same Wi-Fi get online?", chipsByStep.scope);
    }
    return addMessage('bot', "That is annoying, especially when you just want to play. Quick split: can another device on the same Wi-Fi get online?", chipsByStep.scope);
  }

  if (state.step === 'scope') {
    if (isUnsure(t)) {
      state.lastAction = 'Asked customer to verify Wi-Fi using phone';
      state.cause = 'Need to identify console vs home network';
      updateSidebar(42, 'Checking Wi-Fi scope');
      return addMessage('bot', "No problem. Quick way to check: on your phone, turn off cellular data, stay on Wi-Fi, and open any webpage. Does it load?", ['Yes, page loads', 'No, page does not load']);
    }
    if (isYes(t)) {
      state.networkScope = 'console-only';
      state.cause = 'Likely console-specific connection issue';
      state.step = 'networkTest';
      state.lastAction = 'Confirmed other devices are online';
      updateSidebar(52, 'Console branch');
      return addMessage('bot', "Good clue. Your home internet is probably okay, so I’ll focus on the console. Run the console network test from Network Settings. What result do you see?", chipsByStep.networkTest);
    }
    if (isNo(t)) {
      state.networkScope = 'home-network';
      state.cause = 'Likely router or modem issue';
      state.step = 'routerLights';
      state.lastAction = 'Confirmed multiple devices are offline';
      updateSidebar(52, 'Router branch');
      return addMessage('bot', "Since other devices are offline too, the console is probably not the main problem. Look at the router or modem lights. What do you see?", chipsByStep.routerLights);
    }
    return recover("I may have missed that. For this step, I only need to know whether another device on the same Wi-Fi can get online.", chipsByStep.scope);
  }

  if (state.step === 'networkTest') {
    if (isUnsure(t)) {
      state.lastAction = 'Guided user to network test';
      updateSidebar(58, 'Finding test result');
      return addMessage('bot', `No worries. On ${state.console}, open Network or Internet Settings and look for Test Connection / Test Internet. You do not need the exact wording - just tell me if it says Connected, Failed, or if the Wi-Fi name is missing.`, chipsByStep.networkTest);
    }
    if (/connected|success|works/.test(t)) {
      state.cause = 'Console online; likely app/game service or account issue';
      state.step = 'fixed';
      state.lastAction = 'Network test passed';
      updateSidebar(72, 'Game/app branch');
      return addMessage('bot', "Great - the console is online. If one game still fails, close the game completely and reopen it. Then try the console store or another online game. Did the original game start working?", chipsByStep.fixed);
    }
    if (/cannot find|can't find|cant find|missing|not showing|wifi/.test(t)) {
      state.cause = 'Console cannot see Wi-Fi network';
      state.step = 'fixed';
      state.lastAction = 'Recommended moving closer and restarting Wi-Fi scan';
      updateSidebar(70, 'Wi-Fi visibility');
      return addMessage('bot', "If the Wi-Fi name is missing, move the console closer to the router if possible, restart the Wi-Fi scan, and check whether your router has both 2.4 GHz and 5 GHz names. Try the one with the stronger signal. Did that fix it?", chipsByStep.fixed);
    }
    if (isNo(t) || /fail|dns|nat|ip|password/.test(t)) {
      state.cause = 'Saved Wi-Fi, password, signal, or DNS problem';
      state.step = 'fixed';
      state.lastAction = 'Recommended forget network and reconnect';
      updateSidebar(70, 'Reconnect Wi-Fi');
      return addMessage('bot', "Thanks. That usually points to saved Wi-Fi details, signal, or DNS. First, forget the Wi-Fi network on the console, reconnect, and type the password slowly. Did that fix it?", chipsByStep.fixed);
    }
    return recover("I am looking for the network test result, not the game name yet. What does it show?", chipsByStep.networkTest);
  }

  if (state.step === 'routerLights') {
    if (/not near|away|can't see|cannot see|not home/.test(t)) {
      state.lastAction = 'Asked user to power cycle router when available';
      updateSidebar(62, 'Router check pending');
      return addMessage('bot', "That is okay. When you can reach it, unplug the router and modem for 30 seconds, plug the modem in first, then the router. After the lights settle, try the console again. Did that fix it?", chipsByStep.fixed);
    }
    if (isYes(t)) {
      state.step = 'fixed';
      state.lastAction = 'Router lights normal; recommended power cycle';
      updateSidebar(68, 'Router refresh');
      return addMessage('bot', "Even with normal lights, a refresh can clear a stuck connection. Unplug the router for 30 seconds, plug it back in, wait two minutes, then test the console. Did that fix it?", chipsByStep.fixed);
    }
    if (isNo(t)) {
      state.step = 'fixed';
      state.cause = 'Router/modem signal issue';
      state.lastAction = 'Recommended router/modem restart';
      updateSidebar(68, 'Router signal issue');
      return addMessage('bot', "Red or blinking internet lights usually mean the router or modem has not reconnected. Unplug the modem and router for 30 seconds, plug the modem in first, then the router. Did service come back?", chipsByStep.fixed);
    }
    return recover("I only need the router light status here: normal, red/blinking, or you are not near it.", chipsByStep.routerLights);
  }

  if (state.step === 'fixed') {
    if (isYes(t)) {
      state.lastAction = 'Confirmed issue resolved';
      state.cause = state.cause === 'Unknown' ? 'Resolved after guided checks' : state.cause;
      updateSidebar(100, 'Resolved');
      return addMessage('bot', `Nice - glad you are back online. I would save this note: ${state.console}; ${state.cause}; last useful fix: ${state.lastAction}.`);
    }
    if (isNo(t) || isUnsure(t)) {
      state.step = 'finalTry';
      state.lastAction = 'Issue persisted after main fix';
      updateSidebar(82, 'Last isolation check');
      return addMessage('bot', "Thanks for sticking with it. Last isolation check: if you can, connect the console directly to the router with an Ethernet cable and test again. What happens?", chipsByStep.finalTry);
    }
    return recover("Just tell me whether that step fixed the connection.", chipsByStep.fixed);
  }

  if (state.step === 'finalTry') {
    state.escalated = true;
    if (/wired works|ethernet works|works/.test(t)) {
      state.cause = 'Wi-Fi signal or router wireless setting issue';
      state.lastAction = 'Wired connection worked';
      updateSidebar(94, 'Wi-Fi-specific issue');
      return addMessage('bot', "That tells us the console can get online, but Wi-Fi is the weak point. Best next steps: keep using Ethernet, move the router/console closer, or split 2.4 GHz and 5 GHz network names. I would escalate with that note if Wi-Fi still matters.");
    }
    state.cause = 'Needs advanced support';
    state.lastAction = 'Escalation summary prepared';
    updateSidebar(94, 'Ready to escalate');
    return addMessage('bot', `I do not want to make you loop through the same steps. Here is the support summary I would pass to an agent:\nConsole: ${state.console}\nSymptom: ${state.issue}\nScope: ${state.networkScope || 'not confirmed'}\nLikely cause: ${state.cause}\nTried: ${state.lastAction}`);
  }
}

function recover(prefix, chips) {
  state.retryCount += 1;
  const extra = state.retryCount >= 2
    ? " You can also click one of the buttons below so we stay on track."
    : "";
  addMessage('bot', `${prefix}${extra}`, chips);
}

function reset({ demo = null } = {}) {
  chatLog.innerHTML = '';
  Object.assign(state, {
    step: 'console', console: null, issue: null, networkScope: null, cause: 'Unknown',
    lastAction: 'No action yet', retryCount: 0, escalated: false
  });
  updateSidebar(10, 'Waiting for console');

  if (demo && demoTranscripts[demo]) {
    demoTranscripts[demo].forEach(([sender, text]) => addMessage(sender, text));
    if (demo === 'mid') {
      Object.assign(state, { console: 'Xbox', issue: 'It will not connect online', networkScope: 'console-only', cause: 'Saved Wi-Fi, password, signal, or DNS problem', lastAction: 'Recommended forget network and reconnect', step: 'fixed' });
      updateSidebar(70, 'Reconnect Wi-Fi');
    } else {
      Object.assign(state, { console: 'Nintendo Switch', issue: 'Fortnite is cooked', cause: 'Need to identify console vs home network', lastAction: 'Asked customer to verify Wi-Fi using phone', step: 'scope' });
      updateSidebar(42, 'Checking Wi-Fi scope');
    }
    return;
  }

  addMessage('bot', "Hey - I can help get your console back online. I’ll ask only what I need and keep a note of what we tried.", chipsByStep.console);
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  handleUserMessage(input.value);
});
restartBtn.addEventListener('click', () => reset());

const params = new URLSearchParams(window.location.search);
reset({ demo: window.DEMO_MODE || params.get('demo') });
