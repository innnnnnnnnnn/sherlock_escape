import { audio } from './audio.js';
import { generateRoom } from './puzzles.js';

// --- GAME STATE ---
let state = {
  level: 1,
  room: null,
  inventory: [], // Array of item objects: { id, name, desc, inspectDesc }
  selectedItem: null,
  solvedObjects: new Set(), // IDs of objects successfully completed
  timerSeconds: 0,
  timerInterval: null,
  typewriterTimeout: null,
  currentPlacedGems: [null, null, null, null], // Slots 0-3 for logic gems
  currentPlacedChemicals: [], // Array of vialIds poured into reaction tube
  musicPlaying: false
};

// --- DOM ELEMENTS ---
const lobbyScreen = document.getElementById('lobby-screen');
const gameScreen = document.getElementById('game-screen');
const victoryScreen = document.getElementById('victory-screen');

const btnStart = document.getElementById('btn-start');
const btnMusic = document.getElementById('btn-music');
const btnMute = document.getElementById('btn-mute');
const btnHint = document.getElementById('btn-hint');
const btnNextLevel = document.getElementById('btn-next-level');

const roomTitle = document.querySelector('.room-title');
const statLevel = document.getElementById('stat-level');
const statTime = document.getElementById('stat-time');
const narrativeText = document.getElementById('narrative-text');
const objectsGrid = document.getElementById('objects-grid');
const doorZone = document.getElementById('door-zone');
const doorName = document.getElementById('door-name');
const doorDesc = document.getElementById('door-desc');
const btnInspectDoor = document.getElementById('btn-inspect-door');

const inventoryGrid = document.getElementById('inventory-grid');
const inventoryActions = document.getElementById('inventory-actions');
const selectedItemName = document.getElementById('selected-item-name');
const btnItemInspect = document.getElementById('btn-item-inspect');
const btnItemDeselect = document.getElementById('btn-item-deselect');
const journalLogs = document.getElementById('journal-logs');

// Modals
const inspectorModal = document.getElementById('inspector-modal');
const closeInspector = document.getElementById('close-inspector');
const inspectedItemContent = document.getElementById('inspected-item-content');

const lockModal = document.getElementById('lock-modal');
const closeLock = document.getElementById('close-lock');
const lockInstruction = document.getElementById('lock-instruction');
const btnSubmitCode = document.getElementById('btn-submit-code');
const lockErrorMsg = document.getElementById('lock-error-msg');

const lockInputCipher = document.getElementById('lock-input-cipher');
const cipherInput = document.getElementById('cipher-input');

const lockInputMath = document.getElementById('lock-input-math');

const lockInputLogic = document.getElementById('lock-input-logic');
const gemPool = document.getElementById('gem-pool');
const btnResetGems = document.getElementById('btn-reset-gems');

const lockInputChemical = document.getElementById('lock-input-chemical');
const vialPool = document.getElementById('vial-pool');
const btnResetChemicals = document.getElementById('btn-reset-chemicals');

const toastHint = document.getElementById('toast-hint');

// --- INITIALIZATION & GENERAL BINDINGS ---
window.addEventListener('DOMContentLoaded', () => {
  btnStart.addEventListener('click', startGame);
  btnMusic.addEventListener('click', toggleMusic);
  btnMute.addEventListener('click', toggleMute);
  btnHint.addEventListener('click', showHint);
  btnNextLevel.addEventListener('click', nextLevel);
  
  // Inventory actions
  btnItemInspect.addEventListener('click', openItemInspector);
  btnItemDeselect.addEventListener('click', deselectItem);
  
  // Close Modals
  closeInspector.addEventListener('click', () => {
    audio.playPaper();
    inspectorModal.classList.remove('active');
  });
  
  closeLock.addEventListener('click', () => {
    audio.playPaper();
    lockModal.classList.remove('active');
  });
  
  btnInspectDoor.addEventListener('click', openDoorLockModal);
  btnSubmitCode.addEventListener('click', submitCodeAttempt);
  
  // Math dial clickers
  document.querySelectorAll('.dial-btn').forEach(btn => {
    btn.addEventListener('click', handleDialChange);
  });

  // Gem and Chemical Reset Buttons
  btnResetGems.addEventListener('click', resetPlacedGems);
  btnResetChemicals.addEventListener('click', resetPlacedChemicals);
});

// --- AUDIO CONTROLLER HANDLERS ---
function toggleMusic() {
  audio.init();
  if (state.musicPlaying) {
    audio.stopMusic();
    btnMusic.textContent = "🎵 音樂：關";
    state.musicPlaying = false;
  } else {
    audio.startMusic();
    btnMusic.textContent = "🎵 音樂：開";
    state.musicPlaying = true;
  }
}

function toggleMute() {
  audio.init();
  const muted = audio.toggleMute();
  btnMute.textContent = muted ? "🔇 音效：關" : "🔊 音效：開";
}

// --- GAME LIFECYCLE ---
function startGame() {
  audio.init();
  audio.startClock();
  
  // Auto-play music when starting for immersion
  if (!state.musicPlaying) {
    audio.startMusic();
    btnMusic.textContent = "🎵 音樂：開";
    state.musicPlaying = true;
  }
  
  lobbyScreen.classList.remove('active');
  gameScreen.classList.add('active');
  
  state.level = 1;
  state.timerSeconds = 0;
  startTimer();
  
  loadLevel(state.level);
}

function startTimer() {
  if (state.timerInterval) clearInterval(state.timerInterval);
  state.timerInterval = setInterval(() => {
    state.timerSeconds++;
    updateTimerUI();
  }, 1000);
}

function updateTimerUI() {
  const m = Math.floor(state.timerSeconds / 60).toString().padStart(2, '0');
  const s = (state.timerSeconds % 60).toString().padStart(2, '0');
  statTime.textContent = `${m}:${s}`;
}

function loadLevel(levelNum) {
  state.room = generateRoom(levelNum);
  state.inventory = [];
  state.selectedItem = null;
  state.solvedObjects.clear();
  
  // Reset placement slots
  state.currentPlacedGems = [null, null, null, null];
  state.currentPlacedChemicals = [];
  
  // Render views
  roomTitle.textContent = state.room.title;
  statLevel.textContent = state.room.level;
  
  doorName.textContent = state.room.doorName;
  doorDesc.textContent = state.room.doorDesc;
  
  renderInventory();
  renderObjects();
  
  // Reset journal
  journalLogs.innerHTML = `
    <div class="journal-entry">
      <span class="journal-time">案發第一天</span>
      你進入了房間。周圍透露著不尋常的蛛絲馬跡。大門被【${state.room.doorName}】死死鎖住。
    </div>
  `;
  
  // Display dynamic narrative typewriter
  typewrite(state.room.intro);
}

// --- TYPEWRITER NARRATION EFFECT ---
function typewrite(text) {
  if (state.typewriterTimeout) clearTimeout(state.typewriterTimeout);
  narrativeText.textContent = "";
  
  let i = 0;
  function printChar() {
    if (i < text.length) {
      narrativeText.textContent += text.charAt(i);
      
      // Synthesize typewriter typewriter clicks periodically
      if (text.charAt(i) !== ' ' && i % 2 === 0) {
        audio.playTypewriter();
      }
      
      i++;
      // Normal typing speed 35ms, commas pause slightly longer
      let delay = 35;
      if (['。', '，', '！', '？', '\n'].includes(text.charAt(i - 1))) {
        delay = 300;
      }
      
      state.typewriterTimeout = setTimeout(printChar, delay);
    }
  }
  printChar();
}

// --- RENDER DYNAMIC HOTSPOTS ---
function renderObjects() {
  objectsGrid.innerHTML = "";
  
  state.room.objects.forEach(obj => {
    const card = document.createElement('article');
    card.className = `object-card ${state.solvedObjects.has(obj.id) ? 'resolved-obj' : ''}`;
    
    // Choose specific emojis for objects
    let emoji = "🔍";
    if (obj.id.includes('desk') || obj.id.includes('workbench')) emoji = "✍️";
    else if (obj.id.includes('bookshelf')) emoji = "📚";
    else if (obj.id.includes('fireplace')) emoji = "🔥";
    else if (obj.id.includes('cabinet') || obj.id.includes('gearrack')) emoji = "🧪";
    else if (obj.id.includes('clock')) emoji = "🕰️";
    else if (obj.id.includes('sofa') || obj.id.includes('armchair')) emoji = "🛋️";
    else if (obj.id.includes('chest') || obj.id.includes('safe')) emoji = "📦";
    else if (obj.id.includes('painting') || obj.id.includes('easel')) emoji = "🖼️";
    else if (obj.id.includes('globe') || obj.id.includes('statue')) emoji = "🌍";
    else if (obj.id.includes('crate') || obj.id.includes('barrel')) emoji = "🪵";
    
    card.innerHTML = `
      <div class="object-icon">${emoji}</div>
      <h4 class="object-name">${obj.name}</h4>
      <p class="object-desc">${obj.desc}</p>
    `;
    
    card.addEventListener('click', () => handleObjectInspect(obj));
    objectsGrid.appendChild(card);
  });
}

// --- INTERACT WITH AN OBJECT ---
function handleObjectInspect(obj) {
  audio.playPaper();
  
  // Case A: Object requires key/vial to be unlocked
  if (obj.isLocked && !state.solvedObjects.has(obj.id)) {
    // Check if player has currently selected the required item
    if (state.selectedItem && state.selectedItem.id === obj.itemRequired) {
      // Unlock!
      audio.playUnlock();
      state.solvedObjects.add(obj.id);
      
      // Update journal log
      addJournalLog(obj.name, obj.actionResult);
      
      // Trigger typewriter narrative block
      typewrite(obj.actionResult);
      
      // Extract the hidden item found inside this object
      if (obj.itemFound) {
        state.inventory.push(obj.itemFound);
        renderInventory();
        addJournalLog(obj.itemFound.name, `搜集到新證物：${obj.itemFound.desc}`);
      }
      
      // Remove item used from inventory (optional, let's keep keys in bags to avoid frustration, or delete it)
      // Let's remove keys once used to clean the inventory
      state.inventory = state.inventory.filter(item => item.id !== obj.itemRequired);
      state.selectedItem = null;
      renderInventory();
      
      renderObjects();
    } else {
      // Locked alert
      audio.playError();
      typewrite(obj.lockedDesc);
      showHintToast(`這個地方鎖住了。你需要先找到【${getItemFriendlyName(obj.itemRequired)}】！`);
    }
    return;
  }
  
  // Case B: General Object (normal inspect or already resolved)
  const isResolved = state.solvedObjects.has(obj.id);
  const playerHasFoundItem = obj.itemFound ? state.inventory.some(i => i.id === obj.itemFound.id) : false;
  
  // Inspect description is a function in puzzle.js
  const displayDesc = obj.inspectDesc(playerHasFoundItem, isResolved);
  typewrite(displayDesc);
  
  // If inspecting grants a new item directly
  if (obj.itemFound && !playerHasFoundItem && !isResolved) {
    audio.playSuccess();
    state.inventory.push(obj.itemFound);
    renderInventory();
    addJournalLog(obj.itemFound.name, `發現關鍵證物：${obj.itemFound.desc}`);
    
    // Mark as resolved
    state.solvedObjects.add(obj.id);
    renderObjects();
  }
}

// --- INVENTORY MANAGEMENT ---
function renderInventory() {
  inventoryGrid.innerHTML = "";
  
  if (state.inventory.length === 0) {
    inventoryGrid.innerHTML = `<div class="empty-inventory">目前道具欄空無一物，請在房間中搜查。</div>`;
    inventoryActions.classList.add('hidden');
    return;
  }
  
  state.inventory.forEach(item => {
    const slot = document.createElement('div');
    slot.className = `inventory-item ${state.selectedItem && state.selectedItem.id === item.id ? 'selected' : ''}`;
    slot.setAttribute('data-name', item.name);
    
    // Custom emojis based on item type
    let emoji = "📜";
    if (item.id.includes('key')) emoji = "🔑";
    else if (item.id.includes('lens')) emoji = "🔍";
    else if (item.id.includes('watch')) emoji = "⏱️";
    else if (item.id.includes('gem')) emoji = "💎";
    else if (item.id.includes('vial')) emoji = "🧪";
    
    slot.textContent = emoji;
    slot.addEventListener('click', () => selectItem(item));
    inventoryGrid.appendChild(slot);
  });
}

function selectItem(item) {
  audio.playPaper();
  
  if (state.selectedItem && state.selectedItem.id === item.id) {
    // Toggle deselect if clicked again
    deselectItem();
  } else {
    state.selectedItem = item;
    selectedItemName.textContent = item.name;
    inventoryActions.classList.remove('hidden');
    renderInventory();
  }
}

function deselectItem() {
  audio.playPaper();
  state.selectedItem = null;
  inventoryActions.classList.add('hidden');
  renderInventory();
}

function openItemInspector() {
  if (!state.selectedItem) return;
  audio.playPaper();
  
  // Populate content inside magnifying lens glass
  inspectedItemContent.textContent = state.selectedItem.inspectDesc;
  
  // Show modal
  inspectorModal.classList.add('active');
}

// Helper to translate item keys for locks
function getItemFriendlyName(id) {
  if (id === 'rusty_key') return '生鏽的鐵鑰匙';
  return id;
}

// --- DETECTIVE JOURNAL LOGS ---
function addJournalLog(title, content) {
  const log = document.createElement('div');
  log.className = 'journal-entry';
  
  const m = Math.floor(state.timerSeconds / 60).toString().padStart(2, '0');
  const s = (state.timerSeconds % 60).toString().padStart(2, '0');
  
  log.innerHTML = `
    <span class="journal-time">時間 [${m}:${s}] - 【${title}】</span>
    ${content}
  `;
  
  journalLogs.prepend(log); // Keep newest entries at top
}

// --- DOOR PUZZLE ACTION MODAL ---
function openDoorLockModal() {
  audio.playPaper();
  lockErrorMsg.classList.add('hidden');
  
  // Check if active items or clues are missing
  const puzzle = state.room.doorPuzzle;
  lockModal.classList.add('active');
  
  // Hide all subdivisions
  lockInputCipher.classList.add('hidden');
  lockInputMath.classList.add('hidden');
  lockInputLogic.classList.add('hidden');
  lockInputChemical.classList.add('hidden');
  
  if (puzzle.type === 'cipher') {
    lockInputCipher.classList.remove('hidden');
    lockInstruction.textContent = "請輸入解鎖信紙上的原始單字（全部大寫）：";
    cipherInput.value = "";
    cipherInput.focus();
    
  } else if (puzzle.type === 'math') {
    lockInputMath.classList.remove('hidden');
    lockInstruction.textContent = "請撥動黃銅數字鎖至正確密碼組合：";
    // Reset dials to 0
    for(let i=0; i<4; i++) {
      document.getElementById(`dial-${i}`).textContent = "0";
    }
    
  } else if (puzzle.type === 'logic') {
    lockInputLogic.classList.remove('hidden');
    lockInstruction.textContent = "請按照正確的幾何順序，將四顆寶石（紅寶石、藍寶石、祖母綠、黃玉）放置入大門插槽中：";
    renderLogicGemsModal();
    
  } else if (puzzle.type === 'chemical') {
    lockInputChemical.classList.remove('hidden');
    lockInstruction.textContent = "請按照精確化學催化順序，將三種藥水依次注入溶劑槽，調配出酸性蝕鎖熔劑：";
    renderChemicalVialsModal();
  }
}

// --- PUZZLE LAYOUTS RENDERING ---

// Gem placement UI
function renderLogicGemsModal() {
  // Clear slots UI
  for (let i = 0; i < 4; i++) {
    const holder = document.getElementById(`slot-${i}-holder`);
    const val = state.currentPlacedGems[i];
    
    if (val) {
      let emoji = "💎";
      if (val === 'gem_red') emoji = "🔴";
      else if (val === 'gem_blue') emoji = "🔵";
      else if (val === 'gem_green') emoji = "🟢";
      else if (val === 'gem_gold') emoji = "🟡";
      holder.textContent = emoji;
    } else {
      holder.textContent = "";
    }
  }
  
  // Render selection pool (only gems currently in inventory)
  gemPool.innerHTML = "";
  const gemItems = state.inventory.filter(i => i.id.startsWith('gem_'));
  
  if (gemItems.length === 0 && state.currentPlacedGems.every(g => g === null)) {
    gemPool.innerHTML = `<span style="font-size: 11px; color:#6e1c18;">（偵探警訊：你尚未在房間搜查到任何寶石證物！）</span>`;
    return;
  }
  
  gemIdsToVibe().forEach(gemId => {
    // Check if gem is in inventory or placed
    const isCollected = state.inventory.some(i => i.id === gemId);
    const isPlaced = state.currentPlacedGems.includes(gemId);
    
    if (isCollected || isPlaced) {
      const gNode = document.createElement('div');
      gNode.className = `pool-gem ${isPlaced ? 'used-gem' : ''}`;
      
      let emoji = "💎";
      if (gemId === 'gem_red') emoji = "🔴";
      else if (gemId === 'gem_blue') emoji = "🔵";
      else if (gemId === 'gem_green') emoji = "🟢";
      else if (gemId === 'gem_gold') emoji = "🟡";
      
      gNode.textContent = emoji;
      gNode.title = getGemName(gemId);
      
      gNode.addEventListener('click', () => {
        if (!isPlaced) placeGemIntoSlot(gemId);
      });
      gemPool.appendChild(gNode);
    }
  });
}

function gemIdsToVibe() {
  return ["gem_red", "gem_blue", "gem_green", "gem_gold"];
}

function getGemName(id) {
  if (id === 'gem_red') return '紅寶石';
  if (id === 'gem_blue') return '藍寶石';
  if (id === 'gem_green') return '祖母綠';
  return '黃玉';
}

function placeGemIntoSlot(gemId) {
  audio.playPaper();
  // Find first empty slot
  const emptyIdx = state.currentPlacedGems.indexOf(null);
  if (emptyIdx !== -1) {
    state.currentPlacedGems[emptyIdx] = gemId;
    renderLogicGemsModal();
  } else {
    showHintToast("插槽已滿！若要重設擺放，請點選下方「重設寶石」按鈕。");
  }
}

function resetPlacedGems() {
  audio.playPaper();
  state.currentPlacedGems = [null, null, null, null];
  renderLogicGemsModal();
}

// Chemical Vials UI
function renderChemicalVialsModal() {
  // Render slot tube reaction panel
  for (let i = 1; i <= 3; i++) {
    const slot = document.getElementById(`tube-slot-${i}`);
    const vialId = state.currentPlacedChemicals[i - 1];
    
    if (vialId) {
      slot.className = "tube-slot vial-filled";
      
      let emoji = "🧪";
      if (vialId === 'vial_blue') emoji = "🔷";
      else if (vialId === 'vial_yellow') emoji = "🔶";
      else if (vialId === 'vial_red') emoji = "🔴";
      else if (vialId === 'vial_green') emoji = "🟢";
      
      slot.textContent = emoji;
      slot.title = getVialName(vialId);
    } else {
      slot.className = "tube-slot";
      slot.textContent = `${i}nd 瓶`;
    }
  }
  
  // Render selection pool (only vials collected)
  vialPool.innerHTML = "";
  const vialItems = state.inventory.filter(i => i.id.startsWith('vial_'));
  
  if (vialItems.length === 0 && state.currentPlacedChemicals.length === 0) {
    vialPool.innerHTML = `<span style="font-size: 11px; color:#6e1c18;">（偵探警訊：你尚未搜集到任何化學藥水試管瓶！）</span>`;
    return;
  }
  
  ["vial_blue", "vial_yellow", "vial_red", "vial_green"].forEach(vId => {
    const isCollected = state.inventory.some(i => i.id === vId);
    const isPoured = state.currentPlacedChemicals.includes(vId);
    
    if (isCollected || isPoured) {
      const vNode = document.createElement('div');
      vNode.className = `pool-vial ${isPoured ? 'used-vial' : ''}`;
      
      let emoji = "🧪";
      if (vId === 'vial_blue') emoji = "🧪🔵";
      else if (vId === 'vial_yellow') emoji = "🧪💛";
      else if (vId === 'vial_red') emoji = "🧪🔴";
      else if (vId === 'vial_green') emoji = "🧪🟢";
      
      vNode.textContent = emoji;
      vNode.title = getVialName(vId);
      
      vNode.addEventListener('click', () => {
        if (!isPoured) pourVialIntoTube(vId);
      });
      vialPool.appendChild(vNode);
    }
  });
}

function getVialName(id) {
  if (id === 'vial_blue') return '藍色藥水';
  if (id === 'vial_yellow') return '黃色藥水';
  if (id === 'vial_red') return '紅色藥水';
  return '綠色藥水';
}

function pourVialIntoTube(vId) {
  audio.playPaper();
  if (state.currentPlacedChemicals.length < 3) {
    state.currentPlacedChemicals.push(vId);
    renderChemicalVialsModal();
  } else {
    showHintToast("溶劑槽已注入 3 瓶藥水！若要更換順序，請重設試管。");
  }
}

function resetPlacedChemicals() {
  audio.playPaper();
  state.currentPlacedChemicals = [];
  renderChemicalVialsModal();
}

// Math Dial increment clicker
function handleDialChange(e) {
  audio.playTypewriter();
  const dialIdx = e.target.getAttribute('data-dial');
  const label = document.getElementById(`dial-${dialIdx}`);
  let currentVal = parseInt(label.textContent);
  
  if (e.target.classList.contains('dial-up')) {
    currentVal = (currentVal + 1) % 10;
  } else {
    currentVal = (currentVal - 1 + 10) % 10;
  }
  
  label.textContent = currentVal;
}

// --- SUBMIT DOOR COMBINATION ATTEMPT ---
function submitCodeAttempt() {
  lockErrorMsg.classList.add('hidden');
  const puzzle = state.room.doorPuzzle;
  let attempt = "";
  
  if (puzzle.type === 'cipher') {
    attempt = cipherInput.value.trim().toUpperCase();
    
  } else if (puzzle.type === 'math') {
    // Construct 4 digit string from dials
    attempt = "";
    for(let i=0; i<4; i++) {
      attempt += document.getElementById(`dial-${i}`).textContent;
    }
    
  } else if (puzzle.type === 'logic') {
    // Check if slots are filled
    if (state.currentPlacedGems.includes(null)) {
      audio.playError();
      showHintToast("你還沒有把所有凹槽插滿寶石呢！");
      return;
    }
    attempt = state.currentPlacedGems.join('-');
    
  } else if (puzzle.type === 'chemical') {
    if (state.currentPlacedChemicals.length < 3) {
      audio.playError();
      showHintToast("反應溶劑需要完整的 3 瓶藥水進行催化！");
      return;
    }
    attempt = state.currentPlacedChemicals.join('-');
  }
  
  // Validate Attempt
  if (attempt === puzzle.solution) {
    // SUCCESS! ESCAPE THE ROOM
    triggerVictory();
  } else {
    // FAILURE
    audio.playError();
    lockErrorMsg.classList.remove('hidden');
    
    // Penalize time slightly for random guesses (add 10 seconds)
    state.timerSeconds += 10;
    updateTimerUI();
    
    // If user failed chemistry and added green poison
    if (puzzle.type === 'chemical' && state.currentPlacedChemicals.includes('vial_green')) {
      typewrite("💥 警報！你將【綠色毒性藥水】倒入反應器中，頓時升起了令人作嘔的滾滾毒煙！你被嗆得劇烈咳嗽，體力值大減！（扣除 20 秒解密時間！）");
      state.timerSeconds += 20;
    }
  }
}

// --- LEVEL ESCAPED VICTORY PANEL ---
function triggerVictory() {
  clearInterval(state.timerInterval);
  audio.playUnlock();
  
  setTimeout(() => {
    audio.playWinTheme();
    
    lockModal.classList.remove('active');
    gameScreen.classList.remove('active');
    victoryScreen.classList.add('active');
    
    // Render statistics
    document.getElementById('victory-level').textContent = state.level;
    
    const m = Math.floor(state.timerSeconds / 60).toString().padStart(2, '0');
    const s = (state.timerSeconds % 60).toString().padStart(2, '0');
    document.getElementById('victory-time').textContent = `${m}:${s}`;
  }, 600);
}

// --- PROCEDURAL RECURRING STAGE TRANSITION ---
function nextLevel() {
  audio.playPaper();
  victoryScreen.classList.remove('active');
  gameScreen.classList.add('active');
  
  state.level++;
  // Reset level timer segment or keep cumulative? Cumulative is more challenging!
  // Let's keep it cumulative for leaderboard vibe
  startTimer();
  
  loadLevel(state.level);
}

// --- DYNAMIC HINTS ENGINE ---
function showHint() {
  audio.playPaper();
  const puzzle = state.room.doorPuzzle;
  
  // Log hint in notebooks
  addJournalLog("福爾摩斯的備忘錄", `【線索提示】：${puzzle.hint}`);
  showHintToast("福爾摩斯的推理線索已成功記錄在你的【線索筆記】中！");
  
  // Update typewriter description
  typewrite(`🤔 你正閉目沉思。在腦海中，你快速整理出這道大門的解鎖關鍵：\n\n「${puzzle.hint}」`);
}

// Toast Alert Manager
function showHintToast(message) {
  toastHint.textContent = message;
  toastHint.classList.add('active');
  
  setTimeout(() => {
    toastHint.classList.remove('active');
  }, 4000);
}
