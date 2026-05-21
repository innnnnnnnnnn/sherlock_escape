const ROOM_THEMES = [
  {
    title: "貝克街221B的隱密書房",
    intro: "你站在貝克街221B的隱密書房中。壁爐裡的爐火正微微跳動，空氣中瀰漫著煙草與舊羊皮紙的香氣。福爾摩斯留下一封信，指出華生被困在某個地方，而唯一的出口已被複雜的機械鎖緊緊鎖上...",
    exitName: "黃銅機械鎖門",
    exitDesc: "一道厚實的橡木門，上面嵌有黃銅質感的機械轉盤密碼鎖。旁邊刻著一行字：『給細心的觀察者』。",
    objectPool: ['desk', 'bookshelf', 'fireplace', 'cabinet', 'clock', 'sofa', 'globe', 'painting']
  },
  {
    title: "倫敦大鐘錶匠的地下工坊",
    intro: "四周充滿了滴答滴答的咬合聲。巨大的發條齒輪在牆壁上轉動，光線從氣窗中斜射進來，照亮漫天飛舞的微塵。這座工坊的主人似乎與一樁黃金竊案有關，而他已將你反鎖在裡面...",
    exitName: "發條齒輪大鐵門",
    exitDesc: "一道布滿齒輪與連桿的鐵門，中央有一個巨大的曲柄把手與密碼輸入盤。只有輸入正確的密碼，機械結構才會釋放。",
    objectPool: ['desk', 'bookshelf', 'clock', 'cabinet', 'painting', 'chest', 'crate', 'globe']
  },
  {
    title: "巴斯克維爾莊園的昏暗圖書館",
    intro: "高聳的書架直達天花板，厚重的絲絨窗簾將外界的迷霧隔絕。巴斯克維爾莊園的圖書館籠罩在詭異的寂靜中。書桌上放著一杯尚未喝完的紅茶，而門口已被一道沉重的密碼石閂鎖死...",
    exitName: "雕花密碼石門",
    exitDesc: "被裝飾著獵犬浮雕的石製拱門，中央有一個古老的密碼旋鈕，散發出陰冷的氣息。",
    objectPool: ['bookshelf', 'desk', 'sofa', 'globe', 'painting', 'chest', 'cabinet', 'fireplace']
  },
  {
    title: "泰晤士河畔的廢棄倉庫",
    intro: "空氣中帶著潮濕與海鹽的鹹味，遠處傳來泰晤士河輪船的汽笛聲。這間堆滿貨物的木造倉庫是走私集團的據點，你被困在這裡，水面正從地板縫隙慢慢滲上來...",
    exitName: "加固鐵皮滑門",
    exitDesc: "厚重的鐵皮滑動門，被一條粗鐵鍊和掛鎖緊緊鎖住。鎖扣上附帶了一個精密字母撥盤鎖。",
    objectPool: ['crate', 'desk', 'bookshelf', 'cabinet', 'clock', 'chest', 'globe', 'painting']
  },
  {
    title: "莫里亞蒂教授的秘密私人收藏室",
    intro: "這是一個極致奢華卻令人毛骨悚然的房間。牆上掛著精準的倫敦地圖，上面畫滿了交錯的紅線。作為宿敵，莫里亞蒂為你準備了這間精緻的牢籠，並在桌上放了一只倒數的沙漏...",
    exitName: "黑曜石密碼門",
    exitDesc: "一扇黑色的精緻門扇，門上平整無比，只有一排發光的按鍵與寶石形狀的插槽，顯示出極高的工藝水平。",
    objectPool: ['desk', 'cabinet', 'clock', 'painting', 'chest', 'fireplace', 'globe', 'sofa']
  }
];

const CIPHER_WORDS = ["HOLMES", "WATSON", "LONDON", "BAKER", "ADLER", "MORIARTY", "LESTRADE", "HUDSON", "MYCROFT", "SCARLET", "CABINET", "POISON", "VIOLET"];

function getRandomElement(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffleArray(arr) {
  const newArr = [...arr];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
}

export function generateRoom(levelNumber) {
  const theme = getRandomElement(ROOM_THEMES);
  
  // Cycle puzzle types based on level number to give nice variety, or random
  const puzzleTypes = ['cipher', 'math', 'logic', 'chemical'];
  const pType = puzzleTypes[(levelNumber - 1) % puzzleTypes.length];
  
  let doorPuzzle = {
    type: pType,
    solution: "",
    hint: "",
    introClue: ""
  };
  
  const roomObjects = [];
  const clueItems = [];
  const normalItems = [];
  
  if (pType === 'cipher') {
    const word = getRandomElement(CIPHER_WORDS);
    const shift = getRandomInt(1, 5);
    
    let encrypted = "";
    for (let i = 0; i < word.length; i++) {
      let code = word.charCodeAt(i);
      code = ((code - 65 + shift) % 26) + 65;
      encrypted += String.fromCharCode(code);
    }
    
    doorPuzzle.solution = word;
    doorPuzzle.hint = `解鎖單字為英文大寫，共有 ${word.length} 個字母。你需要將加密信紙上的密文解密，偏移量是你在懷錶上發現的時間指針！`;
    
    clueItems.push({
      id: "encrypted_letter",
      name: "加密的信紙",
      desc: "一張寫著古怪字元的羊皮紙信，上面寫著一串神秘的大寫英文字母。",
      inspectDesc: `信紙上用精緻的復古墨水寫著：\n\n「密文：${encrypted}」\n\n下方畫著一個奇怪的箭頭符號，指向右方。這顯然是某種凱薩移位密碼（Caesar Cipher），需要找出對應的位移量往左回推。`
    });
    
    clueItems.push({
      id: "cipher_clue_item",
      name: "停擺的黃銅懷錶",
      desc: "一只精緻的維多利亞黃銅懷錶，指針已經停止擺動。",
      inspectDesc: `仔細檢查懷錶，它的指針指在【${shift}點鐘】的方向，背面刻著一行精細的小字：「時間是唯一的坐標，向未來偏移。」這暗示著字母向右偏移了 ${shift} 格。你需要向左回推 ${shift} 格來進行還原！`
    });
    
  } else if (pType === 'math') {
    const digits = [];
    for(let i=0; i<4; i++) {
      digits.push(getRandomInt(1, 9));
    }
    const code = digits.join('');
    
    doorPuzzle.solution = code;
    doorPuzzle.hint = "大門鎖需要一個 4 位數密碼。每一位數字分別隱藏在房間的各個線索中（日記、報紙碎片、撕落的筆記頁、放大鏡刻印）。";
    
    clueItems.push({
      id: "detective_diary",
      name: "破舊的偵探日記",
      desc: "一本封面沾有茶漬的黑色皮質日記本。",
      inspectDesc: `日記中寫道：\n\n「...那起珠寶案的發生年份是在188${digits[1]}年。當時主謀留下了極具嘲諷意味的符號。記住這個年份的最後一位數，它是解開出口鎖鏈的【第二位密碼】。」`
    });

    clueItems.push({
      id: "torn_page",
      name: "撕落的筆記頁",
      desc: "一頁從化學筆記本上撕下來的淡黃色紙張。",
      inspectDesc: `上面寫著一串數字數列：\n\n 2, 4, 8, 14, 22, ${22 + 8 + 2 * digits[2]} ...\n\n等等，後面被墨水弄髒了。但下方寫著：數列第 6 項與第 5 項的差值，減去級距後... 經過計算，最終導出的【第三位密碼】是：${digits[2]}。`
    });

    clueItems.push({
      id: "scrap_paper",
      name: "破碎的報紙碎片",
      desc: "一份過期的《泰晤士報》剪角。",
      inspectDesc: `這份報紙剪角報導了一場火災：\n「...當天有 ${digits[0] * 3} 位消防員參與了撲救，其中 ${digits[0] * 2} 人受了輕傷。目擊者稱，火源處發現了 【 ${digits[0]} 】 個奇怪的油罐...」\n\n【 ${digits[0]} 】這個數字被用紅筆重重地圈了起來，旁邊寫著：【第一位密碼】。`
    });
    
    clueItems.push({
      id: "etched_lens",
      name: "黃銅放大鏡",
      desc: "一個精密的偵探透鏡，可以用來尋找極其細微的線索。",
      inspectDesc: `這是福爾摩斯的經典放大鏡！鏡框邊緣刻著一行幾乎看不見的細小數字：「最後的密鑰是 ${digits[3]}。」\n這就是【第四位密碼】！`
    });

  } else if (pType === 'logic') {
    const gems = ["紅寶石", "藍寶石", "祖母綠", "黃玉"];
    const gemIds = ["gem_red", "gem_blue", "gem_green", "gem_gold"];
    
    const shuffledGemIds = shuffleArray(gemIds);
    const solutionStr = shuffledGemIds.join('-');
    doorPuzzle.solution = solutionStr;
    
    const order = shuffledGemIds.map(id => gemIds.indexOf(id));
    
    const clueLines = [];
    clueLines.push(`「黃玉（黃色）必須放置在第 ${order.indexOf(3) + 1} 個凹槽中。」`);
    
    const greenPos = order.indexOf(2);
    const bluePos = order.indexOf(1);
    if (greenPos < bluePos) {
      clueLines.push(`「祖母綠（綠色）的順序在藍寶石（藍色）之前。」`);
    } else {
      clueLines.push(`「藍寶石（藍色）的順序在祖母綠（綠色）之前。」`);
    }
    
    const redPos = order.indexOf(0);
    if (redPos === 0) {
      clueLines.push(`「紅寶石（紅色）必須放在最左側的第一個位置。」`);
    } else if (redPos === 3) {
      clueLines.push(`「紅寶石（紅色）必須放在最右側的第四個位置。」`);
    } else {
      clueLines.push(`「紅寶石（紅色）不在兩端，它被排在第 ${redPos + 1} 個位置。」`);
    }
    
    doorPuzzle.hint = "你需要將收集到的四顆寶石（紅寶石、藍寶石、祖母綠、黃玉）按照正確的順序放入大門上的四個凹槽中。正確順序隱藏在貴族日記的線索中！";
    
    clueItems.push({
      id: "aristocrat_diary",
      name: "貴族家徽日記",
      desc: "一本燙金的精裝日記本，扉頁印著倫敦某個古老家族的徽章。",
      inspectDesc: `日記裡記錄著機密寶石機關的擺放口訣：\n\n${clueLines.join('\n')}\n\n「...只有遵循此順序，大門才會為正義而開。」`
    });
    
    normalItems.push({ id: "gem_red", name: "紅寶石", desc: "一顆璀璨如火的紅色寶石，散發著溫暖的光芒。", inspectDesc: "一顆完美的切面紅寶石，沉甸甸的。可以在門上的插槽中使用。" });
    normalItems.push({ id: "gem_blue", name: "藍寶石", desc: "一顆深邃如海的藍色寶石，帶著神秘的冰冷感。", inspectDesc: "一顆皇家藍寶石，內部純淨無瑕。可以在門上的插槽中使用。" });
    normalItems.push({ id: "gem_green", name: "祖母綠", desc: "一顆翠綠欲滴的祖母綠寶石，代表著自然的奧秘。", inspectDesc: "一顆鮮艷的綠色寶石。可以在門上的插槽中使用。" });
    normalItems.push({ id: "gem_gold", name: "黃玉", desc: "一顆金黃耀眼的黃玉寶石，宛如落日餘暉。", inspectDesc: "一顆散發著金色光暈的黃玉。可以在門上的插槽中使用。" });
    
  } else if (pType === 'chemical') {
    const vialIds = ["vial_blue", "vial_yellow", "vial_red"];
    const solutionStr = vialIds.join('-');
    doorPuzzle.solution = solutionStr;
    
    doorPuzzle.hint = "大門鎖需要注入正確化學比例調配的酸性溶劑來腐蝕。你必須按照化學筆記的順序，將三種藥水依次倒入大門的溶劑槽中。";
    
    clueItems.push({
      id: "alchemy_notes",
      name: "化學實驗筆記",
      desc: "幾張散落的化學反應方程式筆記，上面畫有燒杯與火焰符號。",
      inspectDesc: `筆記上寫著溶劑合成公式：\n\n「...合成酸性熔劑以腐蝕大鎖時，順序至關重要：\n1. 【藍色藥劑】作為穩定的基底，必須最先注入。\n2. 隨後倒入【黃色藥劑】，此時溶液會發熱並轉為亮綠色。\n3. 最後，緩緩注入【紅色藥劑】作為催化劑，引發最終的溶解反應。\n\n【注意】：絕對不可混入【綠色毒性藥水】，否則會產生致命劇毒氣體！」`
    });
    
    normalItems.push({ id: "vial_blue", name: "藍色藥水瓶", desc: "一個裝有亮藍色透明液體的玻璃試管。", inspectDesc: "試管上寫著：『硫酸銅基底，請小心使用。』" });
    normalItems.push({ id: "vial_yellow", name: "黃色藥水瓶", desc: "一個裝有亮黃色微稠液體的玻璃試管。", inspectDesc: "試管上寫著：『硫代硫酸鈉，具有熱活性。』" });
    normalItems.push({ id: "vial_red", name: "紅色藥水瓶", desc: "一個裝有深紅色黏稠液體的玻璃試管。", inspectDesc: "試管上寫著：『強酸性催化劑，極度危險。』" });
    normalItems.push({ id: "vial_green", name: "綠色藥水瓶", desc: "一個裝有亮綠色氣泡液體的玻璃試管，貼有骷髏圖案。", inspectDesc: "試管上貼著：『劇毒！切勿混入調配。』" });
  }

  const availableObjects = shuffleArray(theme.objectPool).slice(0, 5);
  const allItemsToDistribute = [...clueItems, ...normalItems];
  
  let hasLockedObject = getRandomInt(1, 2) === 1;
  
  if (hasLockedObject) {
    allItemsToDistribute.push({
      id: "rusty_key",
      name: "生鏽的鐵鑰匙",
      desc: "一把造型古舊、覆滿紅褐色鐵鏽的鑰匙。",
      inspectDesc: "這把鑰匙雖然生鏽，但齒角依然完整，應該可以用來打開房裡的某個上鎖抽屜或鐵箱。"
    });
  }
  
  availableObjects.forEach((objType) => {
    let obj = {
      id: objType,
      name: "",
      desc: "",
      inspectDesc: "",
      itemRequired: null,
      itemFound: null,
      isLocked: false,
      lockedDesc: "",
      actionResult: "",
      resolved: false
    };
    
    switch (objType) {
      case 'desk':
        obj.name = "古典桃花心木書桌";
        obj.desc = "一張鋪著綠色天鵝絨的書桌，上面放著墨水瓶與散落的偵查紙張。";
        obj.inspectDesc = "書桌的抽屜微微敞開，裡面堆滿了福爾摩斯調查案件時隨手記下的舊報紙剪報與倫敦地圖。";
        break;
      case 'bookshelf':
        obj.name = "高聳的胡桃木書架";
        obj.desc = "排滿了厚重皮質精裝書的巨大書架，散發出古舊紙張與淡淡霉味。";
        obj.inspectDesc = "你瀏覽了書架上的書名，有《化學分析》、《倫敦街道地圖》等。在書架的一角，有一本特別厚的字典似乎被經常挪動。";
        break;
      case 'fireplace':
        obj.name = "燃著微火的壁爐";
        obj.desc = "壁爐中正燒著木柴，散發出陣陣溫暖，壁爐置物台上放著一排黃銅飾品。";
        obj.inspectDesc = "爐火正旺。壁爐上方的石雕刻著古怪的幾何圖案，壁爐角落散落著一些燒焦的碎紙屑，似乎有人急於銷毀某種證據。";
        break;
      case 'cabinet':
        obj.name = "玻璃標本收藏櫃";
        obj.desc = "一個擦得一塵不染的深色木櫃，裡面陳列著各式各樣的標本與量具。";
        obj.inspectDesc = "展示櫃門鎖著，透過玻璃可以看到裡面放著一些精密儀器和奇特的收藏品。";
        break;
      case 'clock':
        obj.name = "古董立式祖父鐘";
        obj.desc = "一座高大的木製祖父鐘，鐘擺正沉重而規律地『滴答、滴答』擺動。";
        obj.inspectDesc = "這座鐘的指針指向一個奇怪的時間，機芯內部隱約傳來發條咬合的微弱磨損聲。鐘面下方的木質暗格似乎可以打開。";
        break;
      case 'sofa':
        obj.name = "磨損的皮革單人椅";
        obj.desc = "福爾摩斯平時沉思時常坐的深褐色扶手椅，靠墊有些下陷。";
        obj.inspectDesc = "沙發縫隙裡夾著幾根煙斗的灰燼。你把手伸進沙發坐墊下方摸索，似乎有硬物卡在最深處的夾層中。";
        break;
      case 'chest':
        obj.name = "鐵皮加固老旅行箱";
        obj.desc = "一個沉甸甸的木箱，四角用鉚釘鐵皮加固，掛著一把亮黃銅鎖。";
        obj.inspectDesc = "一個被銅鎖牢牢鎖住的旅行箱，箱子表面刻有『S.H.』的縮寫。顯然需要合適的鑰匙才能打開。";
        if (hasLockedObject) {
          obj.isLocked = true;
          obj.itemRequired = "rusty_key";
          obj.lockedDesc = "木箱被一把精緻的黃銅掛鎖緊緊鎖住。你需要找到一把生鏽的鐵鑰匙才能打開它。";
          obj.actionResult = "你將生鏽的鐵鑰匙插入銅鎖，伴隨著清脆的咔嗒聲，鎖頭應聲彈開！木箱被打開了。";
        }
        break;
      case 'painting':
        obj.name = "巨幅維多利亞肖像畫";
        obj.desc = "牆上掛著一幅描繪倫敦霧夜街景的油畫，畫風幽暗而深邃。";
        obj.inspectDesc = "畫中描繪的是被煤氣燈照亮的貝克街。在畫面的右下角，畫家的簽名旁似乎刻有極其細小的字元，肉眼難以看清，需要更精密的放大鏡工具來觀察。";
        break;
      case 'globe':
        obj.name = "黃銅復古地球儀";
        obj.desc = "一個雕刻精美的天球/地球儀，可以手動自由旋轉。";
        obj.inspectDesc = "這具地球儀上標註著許多古老的大陸名稱。轉動它時，內部會發出微弱的空心撞擊聲，底部似乎有一個隱藏的夾層隨之彈開了。";
        break;
      case 'crate':
        obj.name = "防潮貨運木箱";
        obj.desc = "一個半敞開的粗糙木箱，裡面堆放著防震的乾稻草和防水油布。";
        obj.inspectDesc = "你在稻草堆中仔細摸索，撥開防水布，發現裡面藏著一些密封良好的精緻物件。";
        break;
    }
    
    roomObjects.push(obj);
  });
  
  const shuffledObjects = shuffleArray(roomObjects);
  
  allItemsToDistribute.forEach((item) => {
    let targetObj = null;
    
    if (hasLockedObject && item.id !== "rusty_key") {
      targetObj = roomObjects.find(o => o.isLocked && !o.itemFound);
    }
    
    if (!targetObj) {
      targetObj = shuffledObjects.find(o => !o.itemFound && !o.isLocked);
    }
    
    if (!targetObj) {
      targetObj = shuffledObjects.find(o => !o.itemFound);
    }
    
    if (targetObj) {
      targetObj.itemFound = item;
      const origDesc = targetObj.inspectDesc;
      
      targetObj.inspectDesc = (playerHasItem, isResolved) => {
        if (targetObj.isLocked && !isResolved) {
          return targetObj.lockedDesc;
        }
        if (isResolved) {
          return `${origDesc}\n\n（這裡的線索已經被你搜集完畢了。）`;
        }
        return `${origDesc}\n\n✨ 【你在這裡發現了：${item.name}！】（已自動放入你的偵探道具欄）`;
      };
    }
  });
  
  roomObjects.forEach(obj => {
    if (typeof obj.inspectDesc !== 'function') {
      const origDesc = obj.inspectDesc;
      obj.inspectDesc = () => origDesc;
    }
  });
  
  return {
    level: levelNumber,
    title: `${theme.title} (Level ${levelNumber})`,
    intro: theme.intro,
    doorName: theme.exitName,
    doorDesc: theme.exitDesc,
    doorPuzzle: doorPuzzle,
    objects: roomObjects
  };
}
