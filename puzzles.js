// Each position is an identity, even when two scraps carry the same letter.
(() => {
  'use strict';
  const norm = text => String(text).normalize('NFC').toUpperCase().replace(/Ё/g, 'Е');
  const levels = [
    // Солнечный двор
    ['КОТ СОН', 'КСООТН', 'Сладкая дрёма', 'Усатый лежебока свернулся клубком.', 'КОН'],
    ['ЧАЙ ПАР', 'ЧПАЙАР', 'Утро на двоих', 'Над горячей чашкой вьётся облачко.', 'ПАЙ'],
    ['ДОМ САД', 'ДСОАМД', 'За калиткой', 'Из окна рукой подать до яблонь.', 'СОМ САМ ДАМ'],
    ['МЁД ПЧЕЛА', 'МПЧЁЕДЛА', 'Янтарная капля', 'Крылатая труженица и сладость из улья.', 'МЕЛ ПЕЛ ЕЛА'],
    ['МЯЧ ПЁС', 'МПЁЯЧС', 'Давай ещё!', 'Хвостатый друг принёс круглую игрушку.', 'МЕЧ'],
    ['РОЗА РОСА', 'РОРОСЗАА', 'До полудня', 'На колючей красавице блестят утренние капли.', 'ОСА РОС'],
    ['ЗОНТ ЛУЖА', 'ЗЛОУНЖТА', 'Дождь прошёл', 'Складной купол и зеркало на дорожке.', 'ЗЛО ЗОНА ЛУНА ЛОЖА'],
    ['ХЛЕБ СЫР', 'ХЛЕСЫБР', 'Полдник', 'На ломтике из печи лежит кусочек с дырками.', 'ЛЕС'],
    ['КЛЁН ЛИСТ', 'КЛЛЁИСТН', 'Вырезное кружево', 'Дерево и его резная ладошка.', 'ЛЕС ЛЁН КИТ ЛИС КЛИН'],
    ['НОЧЬ ЛУНА', 'ЛНОУЧНАЬ', 'Пока все спят', 'Стало темно, и над крышей зажёгся серебряный круг.', 'ЛУЧ ЛУНЬ ОНА'],
    // Дача у реки
    ['ЛОДКА ВЕСЛО', 'ЛВОЕСДКЛАО', 'На другой берег', 'В чём плывут и чем гребут?', 'ВОЛ ВОДА ВОСК ЛЕС ОДА'],
    ['УТКА РЯСКА', 'УРТЯСКАКА', 'Зелёный пруд', 'Кто крякает и что зелёным ковром лежит на воде?', 'УРА РАК ТАК КАК'],
    ['МОСТ РЕКА', 'РМЕОКСАТ', 'Над течением', 'Сверху идут пешком, внизу плывут по течению.', 'РОТ РОСА МАТ'],
    ['ВЕДРО ВИШНЯ', 'ВВЕИДШРНОЯ', 'Первая горсть', 'В тару с дужкой собирают ягоды с косточкой.', 'ВИД ВИНО ВИДНО ВЕРНО'],
    ['КОСТЁР ДЫМ', 'КДОСЫТМЁР', 'Вечер на поляне', 'Внизу трещат дрова, над ними вьётся сизая струйка.', 'ДОМ СЫР КОТ'],
    ['ЛЕС ГРИБ', 'ГЛЕРСИБ', 'Тихая охота', 'Под деревьями прячется шляпка на ножке.', 'ГЕРБ'],
    ['УДОЧКА РЫБА', 'УРДОЫЧБКАА', 'Клюёт!', 'На одном конце лески рукоятка, на другом улов.', 'РОК РОБА ДОЧКА УРОК РЫБКА'],
    ['ЛЕЙКА ГРЯДКА', 'ГЛРЕЯЙДККАА', 'После зноя', 'Из носика с дырочками поливают рядок овощей.', 'РЕКА РЯД ЕДА ЛЁД'],
    ['АИСТ ГНЕЗДО', 'АГНИЕСЗТДО', 'Высоко над крышей', 'Длинноногая птица у своего дома из веток.', 'ГНЁТ ГИД НЕТ СТО'],
    ['ГИТАРА ПЕСНЯ', 'ПГИЕСТНАЯРА', 'У старой беседки', 'Шесть струн и знакомый припев.', 'ПИР ПАР ПАРА СТАР ТАРА'],
    // Огни у моря
    ['МАЯК СВЕТ', 'МСАВЯЕКТ', 'Ориентир', 'Башня помогает кораблям яркими вспышками.', 'МАТ МАК СЕТ'],
    ['КРАБ ПЕСОК', 'ПКЕРСАОБК', 'Боком по берегу', 'Клешни оставляют следы на мелких крупинках.', 'ПЁС РОК СОК ПЕРО'],
    ['ЯХТА ПАРУС', 'ЯПАХТРАУС', 'Попутный ветер', 'Прогулочное судно и полотно, которое ловит ветер.', 'ПАР ПАС'],
    ['МОРЕ ПЕНА КИТ', 'КМПИОЕТНРАЕ', 'Большой всплеск', 'В солёной воде среди белых пузырьков показался гигант.', 'МЕТР МИР МИНА КОТ ПИР ПИОН'],
    ['ЧАЙКА ПИРС', 'ПЧАИЙРКСА', 'На краю причала', 'Крикливая птица сидит на настиле над водой.', 'ЧАЙ ПИК ПАР ПАРК ПИР'],
    ['СЕТЬ ЯКОРЬ', 'СЯЕКТОЬРЬ', 'После улова', 'Одно удерживает рыбу, другой удерживает корабль.', 'СЕКТОР СЕТ'],
    ['НОЧЬ ПОРТ ЛУЧ', 'НПЛООУРЧТЧЬ', 'Дежурный прожектор', 'Темнота, гавань и тонкая полоса света.', 'ПУТЬ ЛОТ'],
    ['ВОЛНА СКАЛА', 'ВСОКЛАНЛАА', 'Гул прибоя', 'Вода с шумом разбивается о каменную стену.', 'СОН СОК ВОЛ ВОКАЛ'],
    ['ФОНАРЬ ТУМАН', 'ФТУОМНААРНЬ', 'Молочная мгла', 'Уличный огонь едва виден в густой дымке.', 'ФОН ТОН ТОМ'],
    ['НЕБО ЛУНА МЫС', 'МНЛЫЕУСБНОА', 'До нового лета', 'Звёздный свод, серебряный спутник и выступ берега.', 'ЛЕС ЛЁН'],
    // Яблочный сад
    ['ЯБЛОКО ВЕТКА', 'ЯВБЕТЛОККОА', 'Наливное', 'Румяный плод тянет к земле часть дерева.', 'БЕЛКА ТОК ВЕК'],
    ['ЁЖИК ЛИСТВА', 'ЛЁИСТЖВИАК', 'Кто там шуршит?', 'Колючий зверёк в ворохе осеннего золота.', 'ЛЕС ЛИСТ ЛИК'],
    ['БАНКА ВАРЕНЬЕ', 'БВААРНЕНКЬАЕ', 'Лето под крышкой', 'Стеклянная посуда и сладкая заготовка из ягод.', 'БАР БАК АРКА ВАР'],
    ['СОК СТАКАН', 'ССТОАККАН', 'До краёв', 'Фруктовый напиток и посуда без ручки.', 'СТО СТОК'],
    ['БЕЛКА ОРЕХ', 'БОЕРЕЛКХА', 'Запас на зиму', 'У рыжей попрыгуньи в лапках что-то в скорлупе.', 'БОК РЕКА ЁЛКА'],
    ['ЛИСТ ВЕТЕР', 'ЛВИЕТСЕТР', 'В воздухе', 'Что сорвалось с дерева и кто подхватил?', 'ВЕС ЛИС ЛИТР'],
    ['ПИРОГ КОРИЦА', 'КПИОРРИОЦГА', 'На кухне', 'Выпечка с начинкой и душистая пряность в палочках.', 'КОРА ПИР РОГ'],
    ['ТЫКВА СЕМЕЧКИ', 'ТСЕЫМЕКВЧАКИ', 'Золотая осень', 'Большой оранжевый плод и белые зёрнышки внутри.', 'МЕЧ'],
    ['САД СТОЛ ВАЗА', 'ССВАТАОДЗЛА', 'Букет из-за ограды', 'Среди деревьев на четырёх ножках стоит сосуд с цветами.', 'СВАТ СТО СОДА'],
    ['ГРУША КОРЗИНА', 'КГОРРЗУШИНАА', 'С ветки в плетёнку', 'Сладкий плод с узкой верхушкой и плетёная тара.', 'ГОРА КОРА'],
    // Первый снег
    ['СНЕГ СЛЕД', 'ССЛНЕЕДГ', 'Кто прошёл?', 'Белый покров и отпечаток лапки.', 'ЛЁД'],
    ['СНЕГИРЬ ВЕТКА', 'СВЕНТЕГКИАРЬ', 'Красная грудка', 'Зимняя птица на тонкой части дерева.', 'СВЕТ ВЕК СЕТКА'],
    ['ОКНО СВЕЧА', 'ОСКВЕНЧОА', 'Тёплый огонёк', 'В раме за стеклом горит восковой столбик.', 'СЕНО ВЕНА'],
    ['САНКИ ГОРКА', 'ГСОАРНККАИ', 'С ветерком', 'Два полоза и заснеженный склон.', 'ГОРА СОР'],
    ['ЛЁД КОНЬКИ', 'КЛОНЬЁКДИ', 'Пируэт', 'Замёрзшая вода и ботинки с лезвиями.', 'КОНЬ КОД'],
    ['ФОНАРЬ МЕТЕЛЬ', 'ФМОЕТНЕАРЛЬЬ', 'В свете кружится', 'Уличный огонь и снежная буря.', 'МЕТР МЕЛ'],
    ['ЛИСА СУГРОБ', 'СЛУГИРСАОБ', 'Рыжий хвост', 'Хитрая охотница у снежной горки.', 'ЛУГ СЛУГА'],
    ['ШАРФ ШАПКА', 'ШШААРПФКА', 'Перед прогулкой', 'Шею обмотали, голову укрыли.', 'ШАР АРКА'],
    ['ЁЛКА ШАР БАНТ', 'ЁБШЛААНКРТА', 'На самой макушке', 'Хвойная красавица, круглая игрушка и лента с петлями.', 'БАНКА БАК'],
    ['ДОМ ДЫМ ТРУБА', 'ДТДРЫУОМБМА', 'Пора домой', 'Под крышей тепло, а из кирпичной кладки вьётся сизая струйка.', 'ДУБ ДУМА'],
  ].map(([words, letters, title, clue, extras]) => ({
    words: words.split(' '), letters, title, clue, extras: extras.split(' ').filter(Boolean)
  }));

  const dictionary = new Map();
  // Extra words obtainable when the last line can be read in any order.
  const otherWords = 'НОС ТОК КТО КОД АКТ РАК ТОМ РОТ БАР КОРА БРАК РАСА СЕЛО ТЕЛО ОРЁЛ ГОД ЛЕТО ТОЧКА ЛОТ РОГ ВЕС ТОП РОСТ КРОТ СТОП РОД АРКА РАМА МАРТ ТРОПА МОСТ СОРТ КОЛ ТОНУ СОНМ ИСКРА ДАР ДАЛЬ ЛАД ЛАДЬЯ ПАРК ПОСТ СТОН СТЕНА ДОГ РУКА КОСА МАК СОСНА НАСОС'.split(' ');
  for (const word of otherWords) {
    dictionary.set(norm(word), word);
  }
  for (const {words, extras} of levels) {
    for (const w of [...extras, ...words]) dictionary.set(norm(w), w);
  }
  const boards = levels.map(({letters, words}) => {
    const masks = [];
    // Enumerate all embeddings of each intended word in the ORIGINAL string once.
    // A bitmask checks membership without ever renumbering surviving scraps.
    for (const word of words) {
      const target = norm(word), line = norm(letters);
      function extend(ids, mask, start) {
        if (ids.length === target.length) {
          masks.push({mask, move: Object.freeze({ids: Object.freeze(ids), word})});
          return;
        }
        for (let i = start; i <= line.length - target.length + ids.length; ++i) {
          if (line[i] === target[ids.length]) extend([...ids, i], mask | (1 << i), i + 1);
        }
      }
      extend([], 0, 0);
    }
    const memo = new Map([[0, Object.freeze([])]]);
    function moves(mask) {
      if (!memo.has(mask)) {
        const valid = [];
        for (const item of masks) {
          if ((mask & item.mask) !== item.mask) continue;
          const rest = mask ^ item.mask;
          if (!rest || moves(rest).length) valid.push(item.move);
        }
        memo.set(mask, Object.freeze(valid));
      }
      return memo.get(mask);
    }
    return {moves, all: (1 << letters.length) - 1, masks};
  });
  function bits(ids, max) {
    if (!Array.isArray(ids)) return -1;
    let mask = 0, prev = -1;
    for (const id of ids) {
      if (!Number.isInteger(id) || id <= prev || id >= max) return -1;
      mask |= 1 << id;
      prev = id;
    }
    return mask;
  }
  function solve(i, remaining) {
    if (!Number.isInteger(i) || !boards[i]) return [];
    const board = boards[i];
    const mask = remaining === undefined ? board.all : bits(remaining, levels[i].letters.length);
    return mask < 0 ? [] : board.moves(mask);
  }
  function finalMove(i, remaining) {
    const option = solve(i, remaining)[0];
    return option && option.ids.length === remaining?.length ? option : null;
  }
  function spell(i, ids) {
    return ids.map(id => levels[i].letters[id]).join('');
  }
  // Shuffle display slots only. A reproducible seed keeps migration and
  // reloads stable. Prefer new neighbours over an easily spotted rotation.
  function wind(i, remaining, previous = []) {
    const final = finalMove(i, remaining);
    if (!final) return [];
    const ids = final.ids, n = ids.length, target = norm(final.word);
    const before = Array.isArray(previous) ? norm(spell(i, previous)) : '';
    const back = [...target].reverse().join('');
    let best = [], penalty = Infinity;
    function consider(order) {
      const text = norm(spell(i, order));
      if (text === target || text === before) return;
      const score = (dictionary.has(text) ? 200 : 0) + (text === back ? 100 : 0) +
        order.filter((_,k)=>text[k] === target[k]).length * 2 +
        order.filter((_,k)=>k && target.includes(text.slice(k-1,k+1))).length * 3 +
        order.filter((_,k)=>before[k]===text[k]).length;
      if (score < penalty) { best = order; penalty = score; }
    }
    if (i===0 && target==='СОН' && !before) return [ids[2],ids[0],ids[1]];
    let seed = (i+17)*137;
    for (const id of ids.concat(previous || [])) seed = (Math.imul(seed,31)+id) >>> 0;
    for (let k=0;k<32;k++) {
      const order=[...ids];
      for (let j=n-1;j>0;j--) {
        seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
        const q = Math.floor(seed / 4294967296 * (j+1));
        [order[j],order[q]]=[order[q],order[j]];
      }
      consider(order);
    }
    const offset = Math.max(0, ids.indexOf(previous?.[0]));
    for (let k = 1; k <= n; ++k) {
      const start = (offset + n - k) % n;
      consider(ids.slice(start).concat(ids.slice(0,start)));
    }
    if (penalty > 0) {
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
        const order = [...ids];
        [order[a],order[b]] = [order[b],order[a]];
        consider(order);
      }
    }
    return best;
  }
  function judge(i, remaining, ids) {
    const invalid = {kind: 'miss', word: ''};
    if (!Number.isInteger(i) || !boards[i]) return invalid;
    const {letters} = levels[i], board = boards[i];
    const final = finalMove(i, remaining);
    const positions = final && Array.isArray(ids) ? ids.slice().sort((a,b)=>a-b) : ids;
    const state = bits(remaining, letters.length), chosen = bits(positions, letters.length);
    if (state < 0 || chosen <= 0 || (chosen & state) !== chosen) return invalid;
    const text = spell(i, ids), word = dictionary.get(norm(text));
    if (final) {
      if (norm(text) === norm(final.word)) return {kind:'ok', word:final.word};
      return word ? {kind:'extra', word} : {kind:'miss', word:text};
    }
    const candidate = board.masks.find(item => item.mask === chosen);
    if (candidate) {
      const rest = state ^ chosen;
      return {kind: !rest || board.moves(rest).length ? 'ok' : 'blocked', word: candidate.move.word};
    }
    return word ? {kind: 'extra', word} : {kind: 'miss', word: text};
  }
  globalThis.Puzzles = {levels, norm, solve, judge, wind, otherWords};
})();
