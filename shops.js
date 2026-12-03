// budget is a rounded estimate for the entire order described in meal, in yen.
// Coordinates use WGS84. A separate locationSource overrides the store page when needed.
// g = Google マップの場所ID、r = Google の評価、wk = 曜日ごとの営業時間（Gemini アプリが Google マップで調べた 2026年12月時点の情報）
// wk の書き方: "曜日=開始-終了,開始-終了;曜日=定休"。"翌" は日付をまたぐ時間、"24h" は24時間営業。
const shops = [
  {
    id: "marugame", name: "丸亀製麺", branch: "コーナン中百舌鳥店", genre: "うどん",
    dish: "釜揚げうどん", photo: true, chain: true, budget: 800, meal: "釜揚げうどん並・かしわ天・おむすび",
    walk: 15, address: "北区中百舌鳥町3丁428-2", coords: [34.553509, 135.511162],
    hours: "平日 10:00〜19:45／土日 10:00〜20:30", periods: [["月火水木金","10:00","19:45"],["土日","10:00","20:30"]],
    note: "2026年11月25日から、かけうどん（並）が390円に値下げされています。",
    source: "https://stores.marugame.com/110156", g: "ChIJ8SDP9MfbAGARriHwWrxhePs", r: 3.3
  },
  {
    id: "mcd", name: "マクドナルド", branch: "なかもず店", genre: "バーガー",
    dish: "ビッグマック", photo: true, chain: true, budget: 800, meal: "ビッグマック・ポテトM・ドリンクM",
    walk: 15, address: "北区中百舌鳥町2丁91", coords: [34.556561, 135.505324],
    hours: "6:00〜24:00", periods: [["毎日","06:00","24:00"]], note: "朝マックは10:30まで、ビッグマックは10:30からです。席数118・無料Wi-Fiあり。",
    source: "https://map.mcdonalds.co.jp/map/27784", locationSource: "https://mapfan.com/spots/SCQYI,6S,JF5", g: "ChIJ4fAFilnbAGARNGb4qo8_pz0", r: 3.9
  },
  {
    id: "coco", name: "CoCo壱番屋", branch: "堺中百舌鳥店", genre: "カレー",
    dish: "ロースカツカレー", photo: true, chain: true, budget: 1100, meal: "ロースカツカレー・普通量を1皿",
    walk: 12, address: "北区中百舌鳥町6丁959-1", coords: [34.551399, 135.505162],
    hours: "10:45〜24:00（L.O.）", periods: [["毎日","10:45","24:00"]], note: "22:00以降は深夜料金として7%が加算されます。",
    source: "https://tenpo.ichibanya.co.jp/map/1671/", g: "ChIJf61SlbfbAGAR7eJW85ZrsoI", r: 3.7
  },
  {
    id: "kura", name: "くら寿司", branch: "中百舌鳥店", genre: "寿司",
    dish: "にぎり寿司", photo: true, photoDish: "たまご焼き", chain: true, budget: 1500,
    meal: "たまご・まぐろ・サーモンなど価格帯の異なる寿司を合わせて約10皿",
    walk: 18, address: "北区百舌鳥梅町3丁46-6", coords: [34.550931, 135.499202],
    hours: "11:00〜23:00", periods: [["毎日","11:00","23:00"]], note: "最終入店は22:30です。ネット予約ができます。",
    source: "https://shop.kurasushi.co.jp/detail/435", g: "ChIJd7BR9brbAGAR9PHPlQhEj6w", r: 3.5
  },
  {
    id: "ohsho", name: "大阪王将", branch: "中百舌鳥店", genre: "中華",
    dish: "元祖焼餃子", photo: true, chain: true, budget: 1000, meal: "元祖焼餃子1人前と炒飯",
    walk: 15, address: "北区百舌鳥梅町3丁2-1", coords: [34.552267, 135.503407],
    hours: "11:30〜22:15", periods: [["毎日","11:30","22:15"]], note: "ラストオーダーは21:45です。日替わりランチがあります。",
    source: "https://www.osaka-ohsho.com/store/store_detail.php?shop_id=188", locationSource: "https://mapfan.com/spots/SCQYI,FJK6,C7", g: "ChIJyZn5z7nbAGARym_pmTKjcCg", r: 3.5
  },
  {
    id: "yoshinoya", name: "吉野家", branch: "中百舌鳥店", genre: "丼",
    dish: "牛丼", photo: true, chain: true, budget: 700, meal: "牛丼並盛・サラダ・みそ汁",
    walk: 20, address: "北区百舌鳥梅町2丁3-3", coords: [34.550033, 135.497239],
    hours: "24時間", periods: [["毎日","00:00","24:00"]], note: "定食を店内で食べるとご飯の大盛り・おかわりが無料です。",
    source: "https://stores.yoshinoya.com/yoshinoya/spot/detail?code=ysn_042378",
    locationSource: "https://mapfan.com/spots/SCQYI,JI6,5A", g: "ChIJdYmGybrbAGAR0LQk0cifk3g", r: 3.5
  },
  {
    id: "nakau", name: "なか卯", branch: "堺もず店", genre: "丼",
    dish: "親子丼", photo: true, chain: true, budget: 700, meal: "親子丼並盛・みそ汁・サラダ",
    walk: 20, address: "北区百舌鳥西之町3丁505-2", coords: [34.547367, 135.494201],
    hours: "4:00〜翌3:00", periods: [["毎日","04:00","03:00"]], note: "ラストオーダーは閉店15分前です。2026年9月30日から親子丼（並）は480円です。",
    source: "https://maps.nakau.co.jp/jp/detail/2370.html", g: "ChIJnSrJfa_bAGARcOWws3xvaEY", r: 3.4
  },
  {
    id: "kfc", name: "ケンタッキー", branch: "コーナン中百舌鳥店", genre: "バーガー",
    dish: "チキンフィレバーガー", photo: true, chain: true, budget: 850, meal: "チキンフィレバーガー・ポテト・ドリンク",
    walk: 15, address: "北区中百舌鳥町3丁428-2", coords: [34.553561, 135.510893],
    hours: "10:00〜21:00", periods: [["毎日","10:00","21:00"]], note: "ラストオーダーは閉店20分前です。昼はケンタランチ（590円から）があります。",
    source: "https://search.kfc.co.jp/map/4229", g: "ChIJiSwzDf7bAGARiTxTBx0KHE4", r: 3.4
  },
  {
    id: "misdo", name: "ミスタードーナツ", branch: "南海中百舌鳥駅ショップ", genre: "軽食",
    dish: "ポン・デ・黒糖", photo: true, chain: true, budget: 650, meal: "軽めの一食として、ドーナツ2個とおかずパイ1個を持ち帰り",
    walk: 15, address: "北区中百舌鳥町2丁196", coords: [34.556171, 135.504489],
    hours: "10:00〜21:00", periods: [["毎日","10:00","21:00"]], note: "駅構内のテイクアウト専門店です。",
    source: "https://md.mapion.co.jp/b/misterdonut/info/2073/", g: "ChIJBR2bYo3bAGAREVKD921PcfE", r: 3.1
  },
  {
    id: "ichiban", name: "味の店 一番", branch: "なかもず本店", genre: "洋食",
    dish: "ロースカツ定食", short: "味の店 一番", img: "ichiban.jpg", kind: "image", chain: false, budget: 1250, meal: "ロースカツにご飯と汁物が付く定食1人前",
    walk: 10, address: "北区中百舌鳥町6丁882-3", coords: [34.552961, 135.504187],
    hours: "11:00〜22:00", periods: [["毎日","11:00","22:00"]], note: "ラストオーダーは21:30です。",
    source: "https://www.ajinomise-ichiban.com/ajiichi/1st/", locationSource: "https://tabelog.com/osaka/A2705/A270501/27011458/dtlmap/", g: "ChIJE49ENLjbAGAR9fvch1ODSF0", r: 4.2
  },
  {
    id: "keiji", name: "麺や 鳥の鶏次", branch: "本店", genre: "ラーメン",
    dish: "鶏そば 塩", short: "鳥の鶏次", img: "keiji.jpg", kind: "image", chain: false, budget: 1000, meal: "鶏白湯の鶏そば塩を普通盛で1杯",
    walk: 12, address: "北区中百舌鳥町2丁300", coords: [34.554899, 135.506596],
    hours: "11:00〜翌0:30", periods: [["毎日","11:00","00:30"]], note: "ラストオーダーは24:00です。近くに系列の「麺や 鶏次一家」もあります。",
    source: "https://keiji-project.com/keiji/", locationSource: "https://tabelog.com/osaka/A2705/A270501/27089108/dtlmap/", g: "ChIJ7a6thcfbAGARua4oTN_RDbo", r: 4.1
  },
  {
    id: "berry", name: "ベリーグッド麺", branch: "", genre: "つけ麺",
    dish: "魚介つけ麺", short: "ベリーグッド麺", img: "berry.jpg", kind: "image", chain: false, budget: 1100, meal: "魚介つけ麺1人前とサービスの締めご飯",
    walk: 5, address: "中区新家町349-13", coords: [34.547591, 135.509591],
    hours: "月〜土 11:00〜15:00／月〜金 17:00〜20:30、日曜休", periods: [["月火水木金土","11:00","15:00"],["月火水木金","17:00","20:30"]],
    note: "夜営業や臨時休業はお店のSNSでご確認ください。",
    source: "https://www.instagram.com/berrygoodmen/", locationSource: "https://www.openstreetmap.org/node/5769878661", g: "ChIJEQCNed3bAGAROt1_FV8aN3Y", r: 4.4
  },
  {
    id: "marutoku", name: "まる徳ラーメン", branch: "白鷺本店", genre: "ラーメン",
    dish: "徳島ラーメン", short: "まる徳", chain: false, budget: 1000, meal: "徳島ラーメン1杯とご飯",
    walk: 5, address: "東区白鷺町1丁9-16", coords: [34.547932, 135.508908],
    hours: "11:30〜翌2:00", periods: [["毎日","11:30","02:00"]], source: "https://tabelog.com/osaka/A2705/A270501/27046851/",
    locationSource: "https://www.openstreetmap.org/node/5769889255", g: "ChIJzd_SrcvbAGAR0LVnqB0u4A8", r: 4.1
  },

  // ---- キャンパス内 ----
  // 営業時間と値段は大阪公立大学生協の営業カレンダー・献立表（2026年12月3日確認）。土日・祝日・休暇中の違いは note に書いた
  {id:"coop1", name:"大学生協 中百舌鳥食堂", branch:"B12棟（学生会館）1階・フダイニング", short:"学食", genre:"学内", dish:"丼・カレー・うどん", img:"coop.jpg", kind:"image", chain:false, budget:600, meal:"チキンケバブ丼（583円）など丼1杯。カレー中は363円、かけうどんは308円", address:"中区学園町1-1 B12棟", coords:[34.546346,135.504909], wk:"月火水木金=11:00-15:00;土日=定休", note:"「基本食堂」「フダイニング」は同じ食堂です。土日は休みで、祝日は日によって休みか短縮営業です。春休み・夏休みは平日11:30〜14:15、年末は12月29日〜31日が休みです。生協に入っていない人は来訪者価格になります。写真は他大学の生協食堂のメニューです。", source:"https://west2-univ.jp/sp/menu.php?t=663151", g:"ChIJX5OYdDDbAGARpHExFRHPmh4", r:2.3},
  {id:"seriize", name:"セリーゼ", branch:"B12棟（学生会館）1階", genre:"学内", dish:"持ち帰り弁当", img:"hotmot.jpg", kind:"image", chain:false, budget:500, meal:"ミックス弁当1個（2024年4月時点で500円）", address:"中区学園町1-1 B12棟", coords:[34.546280,135.505060], wk:"月火水木金=11:00-16:00;土日=定休", note:"生協の弁当売店です。祝日・春休み・夏休みは休みです。写真はイメージです。", source:"https://www.omucoop.jp/time/schedule_202612.html"},
  {id:"ciel", name:"ベーカリーカフェ シエル", branch:"B15棟 1階", short:"シエル", genre:"学内", dish:"焼きたてパン", img:"starbucks.jpg", kind:"image", chain:false, budget:500, meal:"パン2個とコーヒー", address:"中区学園町1-1 B15棟", coords:[34.546627,135.505390], wk:"月火水木金=10:00-15:30;土日=定休", note:"生協のベーカリーカフェです。祝日・春休み・夏休みは休みです。今のパンの値段は確認できなかったので、予算は目安です。写真はイメージです。", source:"https://www.omucoop.jp/time/schedule_202612.html", g:"ChIJd8YMcQDbAGAREbXSgWMsSv8"},
  {id:"poco", name:"生協購買 POCO", branch:"B14棟 1階", short:"POCO", genre:"学内", dish:"おにぎり・パン・弁当", chain:false, budget:500, meal:"おにぎり2個と飲み物", address:"中区学園町1-1 B14棟", coords:[34.546844,135.505613], wk:"月火水木金=10:00-17:00;土日=定休", note:"生協のコンビニ（書籍購買）です。春休み・夏休みは平日10:00〜15:00です。値段は確認できなかったので、予算は目安です。", source:"https://www.omucoop.jp/time/schedule_202612.html"},

  // ---- 追加分。位置は OpenStreetMap、または住所から国土地理院の検索で出した概算 ----
  {id:"mcd2", name:"マクドナルド", branch:"百舌鳥店", genre:"バーガー", dish:"ビッグマック", img:"mcd.webp", kind:"same", chain:true, budget:800, meal:"ビッグマック・ポテトM・ドリンクM", address:"北区百舌鳥西之町2丁526", coords:[34.548591,135.494896], wk:"月火水木金土日=24h", osm:"way/534792065", g:"ChIJE8uqdqXbAGARAZZu2LeYtwg", r:3.4},
  {id:"mos", name:"モスバーガー", branch:"なかもず店", short:"モス", genre:"バーガー", dish:"モスバーガー", img:"mos.jpg", kind:"same", chain:true, budget:1000, meal:"モスバーガー・ポテトS・ドリンクS", address:"北区百舌鳥梅町3丁24-5", coords:[34.552009,135.501038], wk:"月火水木金土日=8:00-22:00", osm:"way/740826463", g:"ChIJC6upJLrbAGARp8fysgyBCQg", r:3.9},
  {id:"ringer", name:"リンガーハット", branch:"堺百舌鳥店", genre:"ちゃんぽん", dish:"長崎ちゃんぽん", img:"ringer.jpg", kind:"same", chain:true, budget:1100, meal:"長崎ちゃんぽん・ぎょうざ3個", address:"北区百舌鳥梅町1丁6-2", coords:[34.553216,135.501750], wk:"月火水木金土日=11:00-22:00", osm:"node/3268386859", g:"ChIJsdyjf7nbAGARUF24cRNl2Zs", r:3.6},
  {id:"hotmot", name:"ほっともっと", branch:"堺金岡店", genre:"弁当", dish:"のり弁当", img:"hotmot.jpg", kind:"same", chain:true, budget:600, meal:"のり弁当と豚汁（持ち帰り）", address:"北区金岡町3033-6", coords:[34.557936,135.512363], wk:"月火水木金土日=10:00-22:00", osm:"node/10270994443", g:"ChIJ3yk8SMTbAGARPYCVqJVFI80", r:3.4},
  {id:"rairai", name:"来来亭", branch:"堺白鷺店", genre:"ラーメン", dish:"醤油ラーメン", img:"rairai.jpg", kind:"same", chain:true, budget:1100, meal:"ラーメンと焼飯のセット", address:"東区白鷺町3丁17-1", coords:[34.547617,135.521734], wk:"月火木=11:00-23:30;金=11:00-24:00;土=10:00-24:00;日=10:00-23:30;水=定休", osm:"node/5769848859", g:"ChIJtQjrwSvaAGARdxlirxezyF4", r:4.0},
  {id:"don", name:"ステーキのどん", branch:"中百舌鳥店", genre:"ハンバーグ・ステーキ", dish:"ハンバーグ", img:"don.jpg", kind:"image", chain:true, budget:1800, meal:"ハンバーグかステーキのランチにライス", address:"北区百舌鳥梅町3丁46-1", coords:[34.551160,135.499564], wk:"月火水木=11:00-23:30;金=11:00-24:00;土=10:00-24:00;日=10:00-23:30", note:"スープ付きの日替わりランチがあります。", osm:"node/5767829155", g:"ChIJOy9eXrrbAGARfN8PxDkD0lI", r:3.5},
  {id:"bigboy", name:"ビッグボーイ", branch:"中百舌鳥店", genre:"ハンバーグ・ステーキ", dish:"大俵ハンバーグ", img:"don.jpg", kind:"image", chain:true, budget:1500, meal:"ハンバーグにライスとサラダバー", address:"北区百舌鳥梅町1丁27-7", coords:[34.550331,135.497673], wk:"月火水木金土日=10:00-翌2:00", osm:"node/5415834486", g:"ChIJx0hcxrrbAGARYhHb5Pay1ac", r:3.5},
  {id:"yakinikuking", name:"焼肉きんぐ", branch:"堺百舌鳥店", genre:"焼肉", dish:"焼肉食べ放題", img:"yakiniku.jpg", kind:"image", chain:true, budget:3500, meal:"食べ放題の基本コース", address:"北区百舌鳥梅町2丁3-1", coords:[34.550152,135.497413], wk:"月火水木金=17:00-23:00;土日=11:00-23:00", note:"平日は夜だけの営業です。", osm:"node/6145265444", g:"ChIJTXgNQgfbAGARAxC-0acFgyI", r:3.5},
  {id:"jujukarubi", name:"じゅうじゅうカルビ", branch:"中百舌鳥店", genre:"焼肉", dish:"焼肉", img:"yakiniku.jpg", kind:"image", chain:true, budget:3000, meal:"食べ放題の基本コース", address:"北区長曽根町3047-1", coords:[34.561186,135.510582], wk:"月火水木金土日=11:00-23:30", note:"焼肉の食べ放題のほか、単品の注文もできます。", osm:"node/5774331969", g:"ChIJxZqFesHbAGARhs-IJWFpSvM", r:3.4},
  {id:"jiro", name:"ラーメン荘 歴史を刻め", branch:"なかもず", short:"歴史を刻め", genre:"ラーメン", dish:"二郎系ラーメン", img:"jiro.jpg", kind:"image", chain:false, budget:1000, meal:"ラーメン（野菜・ニンニクのトッピング無料）", address:"北区中百舌鳥町6丁995-3", coords:[34.550110,135.506404], wk:"月火水木金土=11:00-15:00,18:00-23:00;日=定休", osm:"node/6918019440", g:"ChIJZeb02MnbAGARmEFpzy4UTCc", r:3.9},
  {id:"berashio", name:"べらしお", branch:"総本店", genre:"ラーメン", dish:"泡系しおとんこつラーメン", chain:false, budget:1000, meal:"ラーメン1杯とご飯", address:"北区中百舌鳥町5丁659-1", coords:[34.555252,135.505315], wk:"月火水木日=11:00-24:00;金土=11:00-翌1:00", note:"鶏と海老のだしを使った塩味のスープが名物です。", osm:"node/6158097689", g:"ChIJ1dumjbjbAGARcVv0nerE9m8", r:4.5},
  {id:"menyamozu", name:"麺屋もず", branch:"", genre:"ラーメン", dish:"ラーメン", chain:false, budget:1000, meal:"ラーメン1杯とご飯", address:"北区中百舌鳥町5丁666-2", coords:[34.554642,135.505196], wk:"月火水木金土日=11:00-15:00,17:00-23:45", osm:"node/5774333159", g:"ChIJJfqO7XPbAGAROFw1HcYuHVo", r:3.8},
  {id:"hanten", name:"白鷺飯店", branch:"", genre:"中華", dish:"ラーメン・炒飯", img:"hanten.jpg", kind:"image", chain:false, budget:900, meal:"ラーメンと半炒飯のセット", address:"東区白鷺町1丁2-9", coords:[34.549911,135.513071], wk:"火水木金土日=11:30-15:00,17:00-21:00;月=定休", osm:"node/5769889260", g:"ChIJ8YkOTRfbAGARsYiV1A03xJs", r:4.1},
  {id:"gochisou", name:"ごちそう村", branch:"堺なかもず店", genre:"定食", dish:"和定食", img:"gochisou.jpg", kind:"image", chain:true, budget:1300, meal:"ランチ定食1人前", address:"北区金岡町1382-1-6", coords:[34.554450,135.512648], wk:"月火水木=11:30-15:00,18:00-22:00;金=11:30-15:00,18:00-23:00;土=11:30-15:00,17:00-23:00;日=11:30-15:00,17:00-22:00", note:"個室・座敷があります。", osm:"node/10234783467", g:"ChIJaZhuD8_bAGARNeAwMLdJCfU", r:3.7},
  {id:"tomy", name:"グリルトミー", branch:"なかもず店", genre:"洋食", dish:"オムライス", img:"tomy.jpg", kind:"image", chain:false, budget:1000, meal:"オムライスかハンバーグのランチ", address:"東区白鷺町1丁16-15", coords:[34.548157,135.510754], wk:"月=11:00-15:00;火水木金土日=11:00-15:00,18:00-21:30", note:"月曜は昼だけの営業です。", osm:"node/5769888956", g:"ChIJt2D6Hn7bAGARiYENkveaqnc", r:4.2},
  {id:"pho", name:"PHO.310", branch:"", short:"PHO.310", genre:"エスニック", dish:"フォー", img:"pho.jpg", kind:"image", chain:false, budget:1000, meal:"牛肉のフォー1杯", address:"中区新家町346-9", coords:[34.546940,135.509779], wk:"月火水木金土日=11:00-15:00,17:00-22:00", osm:"node/11558883269", g:"ChIJGfIMX53bAGARSlBQa9ZrvqY", r:4.5},
  {id:"baul", name:"SPICE CURRY BAUL", branch:"", short:"BAUL", genre:"カレー", dish:"スパイスカレー", img:"baul.jpg", kind:"image", chain:false, budget:1200, meal:"あいがけのスパイスカレー", address:"東区白鷺町1丁16-15", coords:[34.548133,135.510704], wk:"火水木金土=11:00-14:00,17:00-21:30;日=11:00-14:30;月=定休", osm:"node/11558977048", g:"ChIJ6X7FZSPbAGARb54xkBx--2A", r:4.4},
  {id:"komeda", name:"コメダ珈琲店", branch:"堺なかもず店", short:"コメダ", genre:"カフェ", dish:"カツパン", img:"starbucks.jpg", kind:"image", chain:true, budget:1300, meal:"カツパンとドリンク", address:"北区長曽根町3073-7", coords:[34.561803,135.512082], wk:"月火水木金土日=7:00-23:00", osm:"node/5774331362", g:"ChIJp5srysPbAGARUod5qGkUaKY", r:3.8},
  {id:"dennys", name:"デニーズ", branch:"中百舌鳥店", genre:"洋食", dish:"ハンバーグ", img:"don.jpg", kind:"image", chain:true, budget:1300, meal:"ハンバーグとライス", address:"北区長曽根町3081-28", coords:[34.558011,135.508198], wk:"月火水木金土日=6:00-23:00", osm:"node/5774332659", g:"ChIJDQaQLsfbAGARYQJDLO35Edc", r:3.5},
  {id:"jolly", name:"ジョリーパスタ", branch:"中百舌鳥店", short:"ジョリパ", genre:"パスタ", dish:"パスタ", chain:true, budget:1300, meal:"パスタ1皿とドリンクバー", address:"北区長曽根町3078-6", coords:[34.559986,135.510074], wk:"月火水木金土日=8:00-24:00", osm:"node/5774333360", g:"ChIJFQE1QcHbAGARH0Snb_lEijw", r:3.8},
  {id:"kamakura", name:"鎌倉パスタ", branch:"なかもず店", short:"鎌倉パスタ", genre:"パスタ", dish:"生パスタ", chain:true, budget:1500, meal:"パスタ1皿と焼きたてパン", address:"北区百舌鳥西之町2丁537", coords:[34.548164,135.494580], wk:"月火水木金土日=11:00-22:00", osm:"node/5764908071", g:"ChIJhcregqXbAGARzkkLuNsYUIk", r:3.7},
  {id:"mitaya", name:"三田屋本店", branch:"中百舌鳥店", short:"三田屋", genre:"ハンバーグ・ステーキ", dish:"ヘレステーキ", img:"don.jpg", kind:"image", chain:true, budget:2500, meal:"ランチのステーキセット", address:"北区百舌鳥梅町3丁24-10", coords:[34.552364,135.501282], wk:"月火水木金土日=11:30-22:00", note:"落ち着いた店内のステーキ店です。ランチがあります。", osm:"node/5767830054", g:"ChIJuRZAJrrbAGARf033Hdzqh5I", r:4.2},

  // ---- Gemini アプリが新しく挙げた店 ----
  {id:"matsuya", name:"松屋・松のや", branch:"堺大野芝店", short:"松屋", genre:"丼", dish:"牛めし", photoDish:"牛めしの定食", img:"matsuya.jpg", kind:"same", chain:true, budget:700, meal:"牛めし並盛にみそ汁・生野菜", address:"中区大野芝町137-1", coords:[34.535910,135.517191], wk:"月火水木金土日=24h", note:"松屋と、とんかつの松のやが一緒になった店です。", osm:"node/12846546544", g:"ChIJ_b6YfTHbAGARO21kbSvqW9c", r:3.2},
  {id:"sukiya", name:"すき家", branch:"310号堺大野芝店", genre:"丼", dish:"牛丼", img:"sukiya.jpg", kind:"same", chain:true, budget:650, meal:"牛丼並盛とみそ汁・サラダのセット", address:"中区大野芝町209-1", coords:[34.532756,135.520093], wk:"月火水木金土日=4:00-翌3:00", osm:"node/7514211089", g:"ChIJuSklByLaAGARRYuazpSQA7g", r:3.0},
  {id:"katsuya", name:"かつや", branch:"堺大野芝店", genre:"とんかつ", dish:"カツ丼（梅）", img:"katsuya.jpg", kind:"same", chain:true, budget:800, meal:"カツ丼（梅）と豚汁（小）", address:"中区大野芝町123", coords:[34.536079,135.516946], wk:"月火水木金土日=10:30-23:30", osm:"node/5767832755", g:"ChIJs0YkvSTaAGARRssrz-4n6h0", r:3.5},
  {id:"yayoiken", name:"やよい軒", branch:"堺大野芝店", genre:"定食", dish:"しょうが焼定食", img:"ichifuji.jpg", kind:"image", chain:true, budget:950, meal:"しょうが焼定食（ご飯おかわり自由）", address:"中区大野芝町179", coords:[34.533805,135.519375], wk:"月火水木金=10:00-23:00;土日=7:00-23:00", note:"土日は朝7時から開いています。", osm:"node/7514147901", g:"ChIJiVK8uDDaAGARnOrQbDKpRv4", r:3.6},
  {id:"tokutoku", name:"得得", branch:"大野芝店", genre:"うどん", dish:"うどん", img:"marugame.webp", kind:"image", chain:true, budget:900, meal:"肉うどんとかやくご飯", address:"中区大野芝町136-1", coords:[34.535594,135.517269], wk:"月火水木金土日=11:00-22:00", osm:"node/5767830654", g:"ChIJxaKfYyPaAGAR0m7DhSq5YNc", r:3.6},
  {id:"gusto", name:"ガスト", branch:"東百舌鳥店", genre:"洋食", dish:"ハンバーグ", img:"don.jpg", kind:"image", chain:true, budget:1100, meal:"ハンバーグとライス", address:"中区新家町589-3", coords:[34.537647,135.515879], wk:"月火水木金土日=8:00-翌2:00", osm:"node/4436141690", g:"ChIJeYd4LCXaAGARGSnB-LLc_NI", r:3.4},
  {id:"washokusato", name:"和食さと", branch:"百舌鳥店", short:"さと", genre:"定食", dish:"和定食", img:"gochisou.jpg", kind:"image", chain:true, budget:1300, meal:"定食かランチ膳1人前", address:"北区百舌鳥梅北町3丁115-1", coords:[34.559542,135.494545], wk:"月火水木金土日=11:00-24:00", osm:"node/5785960126", g:"ChIJx-9Q28_bAGARKWjSqkK41Ig", r:3.7},
  {id:"sushiro", name:"スシロー", branch:"堺百舌鳥店", genre:"寿司", dish:"にぎり寿司", img:"sushiro.jpg", kind:"same", chain:true, budget:1500, meal:"いろいろな寿司を合わせて約10皿", address:"北区百舌鳥陵南町3丁1", coords:[34.544700,135.489279], wk:"月火水木金=11:00-23:00;土日=10:30-23:00", osm:"way/740826472", g:"ChIJj_yCZqjbAGARdDcj2wAdOeA", r:3.7},
  {id:"burgerking", name:"バーガーキング", branch:"百舌鳥赤畑店", short:"バーキン", genre:"バーガー", dish:"ワッパー", img:"burgerking.jpg", kind:"same", chain:true, budget:1100, meal:"ワッパーのセット（ポテト・ドリンク）", address:"北区百舌鳥赤畑町3丁114-1", coords:[34.560318,135.493969], wk:"月火水木金土日=9:00-22:00", osm:"node/5785960120", g:"ChIJHZYfGADbAGARKdLmxFwK9K4", r:3.6},
  {id:"hokkahokka", name:"ほっかほっか亭", branch:"堺引野店", genre:"弁当", dish:"のり弁当", img:"hotmot.jpg", kind:"image", chain:true, budget:600, meal:"のり弁当と汁物（持ち帰り）", address:"東区引野町1丁6", coords:[34.547254,135.522585], wk:"月火水木金土日=9:30-21:30", osm:"node/5769848858", g:"ChIJ-7-21SvaAGARLTDb6jzEzSo", r:3.5},
  {id:"konnichitei", name:"今日亭", branch:"中百舌鳥店", genre:"そば", dish:"そば・うどん", img:"soba.jpg", kind:"image", chain:true, budget:1100, meal:"そばと小丼のセット", address:"北区百舌鳥梅町1丁15-5", coords:[34.552798,135.501220], wk:"月火水木金土日=11:00-21:00", note:"石臼で挽いた粉のそば・うどんの店です。釜めしもあります。", osm:"node/5767158658", g:"ChIJOWMnLbrbAGARfYrAXIXE67U", r:3.9},
  {id:"minatometro", name:"街のみなと", branch:"メトロなかもず店", genre:"寿司", dish:"持ち帰り寿司", img:"minato.jpg", kind:"image", chain:true, budget:900, meal:"にぎり寿司のパック（持ち帰り）", address:"北区中百舌鳥町2丁240-1", coords:[34.556210,135.504699], wk:"月火水木金=7:00-21:00;土日=11:00-21:00", note:"大起水産の店です。",osm:"node/7998767118", g:"ChIJPXc0Dv3bAGARjRXqLXzM2CI", r:3.5},
  {id:"kanya", name:"寛屋", branch:"堺百舌鳥店", genre:"ハンバーグ・ステーキ", dish:"俵ハンバーグ", img:"don.jpg", kind:"image", chain:true, budget:1500, meal:"俵ハンバーグのランチ", address:"北区百舌鳥西之町3丁527", coords:[34.548378,135.495661], wk:"月火水木金土日=11:00-15:00,17:00-22:00", osm:"node/5767256259", g:"ChIJqzK7YKXbAGARSTJWBdwcLTg", r:4.1},
  {id:"makotoya", name:"ラーメンまこと屋", branch:"堺新家町店", short:"まこと屋", genre:"ラーメン", dish:"牛じゃんラーメン", img:"rairai.jpg", kind:"image", chain:true, budget:1100, meal:"ラーメンと小ライス", address:"中区新家町586-2", coords:[34.538315,135.515434], wk:"月火水木金土日=11:00-24:00", osm:"way/734582936", g:"ChIJNVkKjejbAGARPNY2AnMqgIM", r:3.7},
  {id:"doutor", name:"ドトール", branch:"なかもず駅前店", genre:"カフェ", dish:"ミラノサンド", img:"starbucks.jpg", kind:"image", chain:true, budget:800, meal:"ミラノサンドとドリンク", address:"北区中百舌鳥町2丁102", coords:[34.556278,135.505537], wk:"月火水木金=6:45-22:00;土日=7:30-22:00", osm:"node/5774331961", g:"ChIJb1Z3vLjbAGARjp51tV4nikQ", r:3.8},
  {id:"starbucks", name:"スターバックス", branch:"堺百舌鳥店", short:"スタバ", genre:"カフェ", dish:"サンドイッチ", img:"starbucks.jpg", kind:"image", chain:true, budget:1200, meal:"サンドイッチとドリンク", address:"北区百舌鳥陵南町2丁633-1", coords:[34.546750,135.492410], wk:"月火水木金土日=7:00-22:00", osm:"node/14106393771", g:"ChIJLevs6A3bAGARfZZK8SH7rjk", r:4.1},
  {id:"mashimashi", name:"ナカモズマシマシ", branch:"", short:"マシマシ", genre:"ラーメン", dish:"G系ラーメン", img:"jiro.jpg", kind:"image", chain:false, budget:1000, meal:"ラーメン1杯（トッピング増し）", address:"北区中百舌鳥町5丁659-1", coords:[34.554951,135.505203], wk:"月火水木金土日=11:00-24:00", g:"ChIJVypJiQHbAGARF3wV3zAluqU", r:4.5},
  {id:"keijiikka", name:"麺や 鶏次一家", branch:"", short:"鶏次一家", genre:"ラーメン", dish:"鶏白湯ラーメン", img:"keiji.jpg", kind:"image", chain:false, budget:1000, meal:"ラーメン1杯", address:"北区中百舌鳥町5丁796-2", coords:[34.553383,135.504318], wk:"月火水木金土日=11:00-24:00", g:"ChIJF32KsjPbAGARc0cAaGMnprw", r:3.4},
  {id:"rikiyokozuna", name:"スタミナラーメン 力横綱", branch:"", short:"力横綱", genre:"ラーメン", dish:"スタミナラーメン", img:"jiro.jpg", kind:"image", chain:false, budget:1000, meal:"ラーメンと唐揚げ", address:"北区中百舌鳥町4丁596", coords:[34.554793,135.500127], wk:"月火木金土日=18:00-23:00;水=定休", note:"夜だけの営業です。豚肉とキャベツのラーメンが名物です。", osm:"node/5293278643", g:"ChIJwyeedrzbAGAR78dCMO7zQ30", r:4.0},
  {id:"kizuna", name:"鶏白湯soba KIZUNA", branch:"中百舌鳥店", short:"KIZUNA", genre:"ラーメン", dish:"鶏白湯そば", img:"keiji.jpg", kind:"image", chain:false, budget:1000, meal:"鶏白湯そば1杯", address:"東区白鷺町1丁16-18", coords:[34.548298,135.510971], wk:"月木金土日=11:00-14:30;火水=定休", note:"昼だけの営業です。", g:"ChIJs8bBXV7bAGARpJG6BKvfK_I", r:4.1},
  {id:"genzou", name:"玄三中華そば", branch:"本店", short:"玄三", genre:"ラーメン", dish:"中華そば", img:"rairai.jpg", kind:"image", chain:false, budget:900, meal:"中華そば1杯", address:"中区新家町509-11", coords:[34.540211,135.513458], wk:"月火水木金土日=11:00-15:00", note:"昼だけの営業です。", g:"ChIJgR8PaADbAGARr0TskQEXUuY", r:4.1},
  {id:"suraj", name:"インド料理 スラジュ", branch:"中百舌鳥店", short:"スラジュ", genre:"カレー", dish:"ナンとカレー", img:"baul.jpg", kind:"image", chain:false, budget:1000, meal:"カレーとナンのランチセット", address:"北区金岡町1182-27", coords:[34.555370,135.511414], wk:"月火水木金土日=11:00-15:00,17:00-22:30", g:"ChIJVXbZrMjbAGARgLoeb2GVn2o", r:4.1},
  {id:"ayo2", name:"Ayo2（あよあよ！カフェ）", branch:"", short:"Ayo2", genre:"カレー", dish:"カレー", img:"baul.jpg", kind:"image", chain:false, budget:1000, meal:"カレーのランチ", address:"北区百舌鳥梅町3丁20-10", coords:[34.551140,135.502594], wk:"月火金土=10:30-15:00;水木日=定休", note:"昼だけの営業です。", g:"ChIJb99sX7fbAGAR_tFHMAdjQkg", r:4.1},
  {id:"karin", name:"中国料理 花梨", branch:"", short:"花梨", genre:"中華", dish:"中華ランチ", img:"chuka.jpg", kind:"image", chain:false, budget:1100, meal:"日替わりの中華ランチ", address:"北区百舌鳥梅町3丁34-8", coords:[34.548870,135.503204], wk:"火水木金土日=11:30-14:30,17:00-21:00;月=定休", g:"ChIJwRsQ3bbbAGARX_jBCJ50_Rk", r:4.4},
  {id:"fukutei", name:"中華料理 福亭", branch:"", short:"福亭", genre:"中華", dish:"炒飯・定食", img:"chuka.jpg", kind:"image", chain:false, budget:900, meal:"定食か炒飯セット", address:"北区百舌鳥梅町3丁", coords:[34.550041,135.501740], wk:"月火水木金土=11:00-15:00,17:00-23:00;日=定休", g:"ChIJPVD2iLnbAGAR05ikXfjBL2M", r:4.1},
  {id:"kagushokudo", name:"かぐ食堂", branch:"", genre:"定食", dish:"日替わり定食", img:"ichifuji.jpg", kind:"image", chain:false, budget:800, meal:"日替わり定食1人前", address:"中区新家町690-8", coords:[34.542530,135.511108], wk:"火水木金土=7:00-10:00,11:00-14:00;月日=定休", note:"朝ごはんと昼ごはんの営業です。", g:"ChIJ6U4sPgDbAGARhlO14Z3bssk", r:4.8},
  {id:"ohirunootomo", name:"お昼のオトモ", branch:"", short:"オトモ", genre:"弁当", dish:"お弁当", img:"hotmot.jpg", kind:"image", chain:false, budget:600, meal:"お弁当1個（持ち帰り）", address:"北区中百舌鳥町2丁66", coords:[34.557220,135.505737], wk:"月火水木金=10:00-14:00,17:00-20:00;土日=10:00-20:00", g:"ChIJdbLlEQDbAGAREY0eTRosmLs", r:3.9},
  {id:"udonroad", name:"うどん 道", branch:"", short:"うどん 道", genre:"うどん", dish:"うどん", img:"marugame.webp", kind:"image", chain:false, budget:900, meal:"うどん1杯とご飯もの", address:"北区長曽根町3083-12", coords:[34.557178,135.507690], wk:"月火水木金土日=11:30-翌1:30", note:"深夜1時半まで開いています。", g:"ChIJRw5R7xrbAGARNBW6qOI6SmY", r:3.2},
  {id:"otonoya", name:"鉄板焼き 音乃家", branch:"", short:"音乃家", genre:"鉄板焼き", dish:"鉄板焼き", chain:false, budget:1300, meal:"鉄板焼きのランチ", address:"北区百舌鳥梅町3丁13-9", coords:[34.550224,135.505371], wk:"月火水木金土日=11:00-23:00", g:"ChIJtU23ahLbAGAROJ1j4JV87xk", r:4.8},
  {id:"umauma", name:"味工房うまうま", branch:"", short:"うまうま", genre:"その他", dish:"昼のランチ", chain:false, budget:1000, meal:"ランチ1食", address:"東区白鷺町1丁12-23", coords:[34.547398,135.510651], wk:"月火水木金土=11:30-14:00,18:00-24:00;日=18:00-24:00",g:"ChIJ9wy411bbAGARSyYpaXkR1uQ", r:4.5},
  {id:"numataya", name:"ぬま田や", branch:"", genre:"その他", dish:"昼のランチ", chain:false, budget:1000, meal:"ランチ1食", address:"北区百舌鳥赤畑町1丁26-8", coords:[34.562311,135.491706], wk:"月火木金土=11:30-14:00,18:00-翌1:00;日=11:30-14:00,18:00-22:00;水=定休",osm:"node/5785959386", g:"ChIJC0VShJzbAGARJPjvc6vrr08", r:4.3},
  {id:"birthcoffee", name:"BIRTH COFFEE", branch:"中百舌鳥店", short:"BIRTH", genre:"カフェ", dish:"カフェごはん", img:"starbucks.jpg", kind:"image", chain:false, budget:1000, meal:"軽食とドリンク", address:"北区中百舌鳥町2丁196（N.KLASS中百舌鳥）", coords:[34.556477,135.504669], wk:"月火水木金土日=8:00-21:00", g:"ChIJ69zbTeHbAGARqnqWkxgJBAY", r:3.9},
  {id:"farmers", name:"Farmer's Cafe MOZU", branch:"", short:"Farmer's", genre:"カフェ", dish:"カフェランチ", chain:false, budget:1300, meal:"ランチプレート", address:"北区中百舌鳥町6丁852 2階", coords:[34.554054,135.505783], wk:"火木金=10:00-16:30,18:00-21:00;土日=10:00-16:30;月水=定休", g:"ChIJOe5kcrjbAGARzyX9IHQ_ZR4", r:4.4},
  {id:"umeumecafe", name:"ウメウメカフェ", branch:"", genre:"カフェ", dish:"カフェランチ", chain:false, budget:1000, meal:"ランチ1食", address:"北区百舌鳥梅町3丁33-6", coords:[34.549194,135.502869], wk:"月火水木金=9:00-17:00;土日=定休", note:"平日だけの営業です。", g:"ChIJUzMN0CvbAGARBZRGiVTln9k", r:4.6},
  {id:"yurinomori", name:"yuri no mori", branch:"", genre:"カフェ", dish:"カフェランチ", chain:false, budget:1200, meal:"ランチ1食", address:"東区白鷺町1丁20-22", coords:[34.549344,135.512611], wk:"火水木土日=11:00-21:00;月金=定休", osm:"node/9958292418", g:"ChIJFwEjD7LbAGARRKgq8paNCek", r:4.3},
  {id:"soupcafe", name:"the SOUP green & cafe", branch:"", short:"the SOUP", genre:"カフェ", dish:"スープランチ", chain:false, budget:1200, meal:"スープのランチ", address:"北区百舌鳥西之町3丁668", coords:[34.545235,135.495438], wk:"火水木=12:00-14:00;月金土日=定休", note:"火〜木の昼だけの営業です。", g:"ChIJY05q6KnbAGAROxvm8aRxCus", r:4.0},
  {id:"okazuya", name:"おかずや", branch:"", genre:"弁当", dish:"手作り弁当・お惣菜", img:"hotmot.jpg", kind:"image", chain:false, budget:600, meal:"お弁当1個（持ち帰り）", address:"北区百舌鳥赤畑町5丁463", coords:[34.556553,135.495422], wk:"月火水金土=10:00-16:00;木日=定休", note:"売り切れしだい終わることがあります。値段は確認できなかったので、予算は目安です。写真はイメージです。"},
  {id:"anporutan", name:"あんぽるたん", branch:"白鷺駅前", genre:"洋食", dish:"日替わりランチ", img:"don.jpg", kind:"image", chain:false, budget:900, meal:"日替わりランチ（ライス・スープ付き、平日11:30〜14:30）", address:"東区白鷺町1丁2-8", coords:[34.550002,135.513037], wk:"月火水金土日=11:30-15:00,17:00-21:00;木=定休", note:"ハンバーグステーキやポークカツは単品1,000円です。写真はイメージです。", priceSource:"http://www.eonet.ne.jp/~important-1981/menu.htm", osm:"node/5769889259", g:"ChIJCUsyTszbAGARtoQgXyZZUB8", r:4.3},
  {id:"kuerokuera", name:"くえろくえら", branch:"", genre:"イタリアン", dish:"Aランチ", chain:false, budget:750, meal:"Aランチ（スープかデザートを選ぶ）", address:"東区白鷺町1丁12-28", coords:[34.547804,135.510191], wk:"火水木金=11:30-13:30;土日=17:30-21:30;月=定休", note:"平日は昼だけ、土日は夜だけの営業です。金曜は持ち帰りだけの週もあります。クレジットカードは使えません。", priceSource:"https://quello-quella.myshopify.com/blogs/lunch", osm:"node/7447855668", g:"ChIJXSNFccvbAGARnk30vnvddZ0", r:4.5},
  {id:"purunyue", name:"プルニュエ", branch:"", genre:"洋食", dish:"オムライス", img:"tomy.jpg", kind:"image", chain:false, budget:1300, meal:"オムライスのランチ", address:"東区白鷺町3丁15-7", coords:[34.546669,135.522736], wk:"火水木金土日=11:30-14:30,17:30-21:00;月=定休", note:"手作りの洋食店で、オムライスが人気です。今の値段は確認できなかったので、予算は目安です（グルメサイトの昼の予算は2,000円まで）。PayPay が使えます。写真はイメージです。", priceSource:"https://retty.me/area/PRE27/ARE87/SUB8701/100000801549/", g:"ChIJly5LeCnaAGARVA85YZ2YU8g", r:4.3},
  {id:"panda", name:"ベーカリーショップ パンダ", branch:"", short:"パンダ", genre:"パン", dish:"パン", chain:false, budget:400, meal:"パン3個（持ち帰り）", address:"北区中百舌鳥町6丁998-3", coords:[34.550259,135.507248], wk:"月水木金土日=7:00-20:00;火=定休", note:"団地の中にある昔からのパン屋です。あげぱんは80円で、ほとんどのパンが100円台です。予算は目安です。", priceSource:"https://blog.blue-home.jp/shopping/bakery/sakai-bakershoppanda-w543-20260515/", g:"ChIJKcp0sMnbAGARvKtocducJBk", r:4.0},
  {id:"ishinoue", name:"イシノウエ", branch:"", genre:"パン", dish:"クイニーアマン", chain:false, budget:450, meal:"クイニーアマン（260円）とあんことバターのフランスパン（190円）", address:"北区百舌鳥梅町3丁10", coords:[34.552448,135.502197], wk:"水木金土日=11:00-19:00;月火=定休", note:"パンと洋菓子の店です。値段は口コミが書かれた時点のものです。クレジットカードは使えません。", priceSource:"https://retty.me/area/PRE27/ARE87/SUB8701/100000056177/", g:"ChIJvx2_kLDbAGARr81c4K54rqU", r:3.7},
  {id:"bell", name:"カフェ&ダイニング ベル", branch:"", short:"ベル", genre:"パスタ", dish:"学生パスタランチ", chain:false, budget:1474, meal:"学生限定のパスタランチ（前菜の盛り合わせ・本日のパスタ・バゲット付き、大盛り無料）", address:"北区百舌鳥梅町3丁35-4", coords:[34.548580,135.503494], wk:"火水木金土日=11:00-15:00;月=定休", note:"大学のすぐ横です。ランチのラストオーダーは14:30で、席は2時間までです。夜はコースだけの予約制です。", priceSource:"https://www.hotpepper.jp/strJ001203440/lunch/", source:"https://dining-belle.com/", g:"ChIJH-LQ8rbbAGARrdAYuf8MlhQ", r:4.3},
  {id:"journey", name:"ジャーニーキッチン", branch:"", genre:"イタリアン", dish:"パスタセット", chain:false, budget:1000, meal:"ランチのパスタセット（前菜付き）", address:"北区中百舌鳥町2丁52", coords:[34.557485,135.505296], wk:"火水木金土=11:30-14:30,18:00-23:00;日=11:30-14:30,18:00-22:00;月=定休", note:"日替わりメインのセットは1,100円からです。PayPay が使えます。", priceSource:"https://mamaoasis.net/737.html", osm:"node/5774331965", g:"ChIJW5sl-93bAGARBzSiq9c-Qcs", r:4.1},
  {id:"g831", name:"G831 Vegetable&Wine", branch:"", short:"G831", genre:"イタリアン", dish:"畑のランチ", chain:false, budget:1200, meal:"一汁七菜 畑のランチ", address:"北区中百舌鳥町2-83", coords:[34.556563,135.506146], wk:"月水木日=11:30-14:00,17:00-21:00;金土=11:30-14:00,17:00-22:00;火=定休", note:"野菜料理の店で、カウンター席があり一人でも入れます。1,200円は紹介記事が出た時点の値段で、グルメサイトの昼の平均は1,500円です。PayPay が使えます。", priceSource:"https://newscast.jp/smart/news/0722901", osm:"node/5774331464", g:"ChIJA4wyp7jbAGARRYJ9q4jiQy8", r:3.9},
  {id:"viedefrance", name:"ヴィ・ド・フランス", branch:"中百舌鳥店", short:"ヴィドフランス", genre:"パン", dish:"クロックムッシュ", img:"starbucks.jpg", kind:"image", chain:true, budget:660, meal:"モーニングセット（クロックムッシュ・ドリンク・選べるサイド）", address:"北区中百舌鳥町2丁101", coords:[34.556300,135.505100], wk:"月火水木金土=7:00-21:00;日=7:30-21:00", note:"店内で食べられます。ドリンクのラストオーダーは20:30です。写真はイメージです。", priceSource:"https://ts-gourmet.net/viedefrance-morning/", source:"https://shop.viedefrance.co.jp/detail/246/", g:"ChIJ-bIturjbAGARcVk8P96a6-o", r:3.8},
  {id:"chouchou", name:"ブランジュリー・シュシュ", branch:"", short:"シュシュ", genre:"パン", dish:"パン", chain:false, budget:600, meal:"パン2〜3個（持ち帰り）", address:"北区金岡町1182-29", coords:[34.555470,135.511560], wk:"火水木金土=8:30-18:00;月日=定休", g:"ChIJqzp46ifWAGARqNWY8EyZKZc", r:4.5}
];

// 大阪公立大学 中百舌鳥キャンパス B7棟から各店までの徒歩の道のり（m）。
// OpenStreetMap の道と歩道のデータで、routing.openstreetmap.de の徒歩ルート計算（OSRM）を使って出した（2026年12月）。
const WALK_M = {
  marugame:1662, mcd:1622, coco:916, kura:958, ohsho:1112, yoshinoya:967, nakau:1302, kfc:1792, misdo:1532,
  ichiban:1205, keiji:1375, berry:826, marutoku:740, coop1:309, seriize:309, ciel:374, mcd2:1257, mos:1033,
  ringer:1305, hotmot:2210, rairai:2236, don:1000, bigboy:941, yakinikuking:946, jujukarubi:2291, jiro:784,
  berashio:1398, menyamozu:1312, hanten:1197, ichifuji:1132, gochisou:1878, tomy:915, pho:852, baul:910,
  komeda:2408, dennys:1836, jolly:2115, kamakura:1241, mitaya:1116, matsuya:2175, sukiya:2618, katsuya:2147,
  yayoiken:2505, tokutoku:2208, gusto:1924, washokusato:2330, sushiro:1847, burgerking:2426, hokkahokka:2346,
  konnichitei:1164, minatometro:1590, kanya:1126, makotoya:1862, doutor:1573, starbucks:1499, mashimashi:1353,
  keijiikka:1247, rikiyokozuna:1522, kizuna:941, genzou:1556, suraj:1922, ayo2:948, karin:600, fukutei:739,
  kagushokudo:1278, ohirunootomo:1755, udonroad:1783, otonoya:843, umauma:967, numataya:2893, birthcoffee:1779,
  farmers:1226, umeumecafe:646, yurinomori:1135, soupcafe:1164, chouchou:1922, okazuya:1988,
  anporutan:1213, kuerokuera:871, journey:1768, g831:1611, purunyue:2349, panda:1072, ishinoue:1115, bell:570, viedefrance:1779
};

// 一人で普通に一食食べたときの値段（Gemini アプリが公式メニューや口コミで調べた、2026年12月時点の税込価格）。
// b = 一食の予算、m = 注文内容、d = 料理名、n = 補足、src = 値段の出典。ここにない項目は上の店データのまま。
const PRICE = {
  marugame:{b:750, m:"かけうどん（並・390円）に天ぷらを2品", n:"かけうどん（並）だけなら390円です。", src:"https://jp.marugame.com/campaign/2026fall/"},
  mcd:{b:770, m:"ビッグマックのバリューセット（ポテトM・ドリンクM）", src:"https://www.mcdonalds.co.jp/products/800000/"},
  mcd2:{b:770, m:"ビッグマックのバリューセット（ポテトM・ドリンクM）", src:"https://www.mcdonalds.co.jp/products/800000/"},
  coco:{b:1055, m:"ロースカツカレー（ライス300g）", src:"https://www.ichibanya.co.jp/menu/pdf/menubook_regular.pdf"},
  kura:{b:1500, m:"110円の皿を中心に、値段の違う皿も混ぜて約10皿", n:"いちばん安い皿は110円です。", src:"https://shop.kurasushi.co.jp/osaka"},
  ohsho:{b:1000, m:"五目炒飯と元祖焼餃子1人前（6個）", src:"http://www.osaka-ohsho.com/menu/%E4%BA%94%E7%9B%AE%E7%82%92%E9%A3%AF/"},
  yoshinoya:{b:700, m:"牛丼並盛（498円）にみそ汁とサラダ", src:"https://www.yoshinoya.com/menu/gyudon/gyu-don/"},
  nakau:{b:700, m:"親子丼並盛（480円）にみそ汁とサラダ", src:"https://www.nakau.co.jp/jp/menu/category/1.html"},
  kfc:{b:690, m:"ケンタランチのてりやきツイスターセット（ポテトS・ドリンクM）", src:"https://www.kfc.co.jp/lp/kfc_burgers_lunch_2026"},
  misdo:{b:671, m:"ポン・デ・リング、オールドファッション、ブレンドコーヒー", src:"https://www.misterdonut.jp/businessinfo/news_release/pdf/nr_260907_01.pdf"},
  mos:{b:930, m:"平日限定の昼割セット（モスバーガー・ポテトM・ドリンクM）", src:"https://www.mos.jp/cp/heijituwari/"},
  ringer:{b:860, m:"長崎ちゃんぽん（レギュラー）", src:"https://www.ringerhut.jp/news/2026/0129_1/"},
  hotmot:{b:480, m:"のり弁当（並盛・持ち帰り）", src:"https://www.hottomotto.com/menu_list/index/27"},
  rairai:{b:1200, m:"ラーメンと半チャーハンの定食", n:"金〜日の営業時間は、Google マップとグルメサイトで食い違っています。", src:"https://mealnote.jp/eatin/rairaitei-eatin/"},
  don:{b:1199, m:"どんハンバーグ＆チキングリルランチ（ライス・パンおかわり自由、スープバー付き）", src:"https://news.dellows.jp/300730/"},
  bigboy:{b:759, m:"手ごねハンバーグ（150g）のグリルランチ", src:"https://www.bigboyjapan.co.jp/menu/lunch/"},
  yakinikuking:{b:3278, m:"58品コース（100分食べ放題）", src:"https://www.yakiniku-king.jp/menu_all/free3/"},
  jujukarubi:{b:1529, m:"じゅうじゅうカルビランチ（定食）", src:"https://www.tomato-a.co.jp/jyujyukarubi/lunch/"},
  gochisou:{b:1650, m:"平日ランチのいろどり膳（ご飯の大盛り・おかわり無料）", src:"https://www.umenu.jp/menus/504.html"},
  komeda:{n:"値段は店ごとに違い、コメダブレンドは460〜700円です。予算は目安です。", src:"https://neage-nenpyo.com/komeda/"},
  dennys:{b:869, m:"照りたまハンバーグ丼（みそ汁付き、ランチ）", src:"https://www.dennys.jp/menu/hamburg-lunch/"},
  jolly:{b:869, m:"ミートソース（ランチはスープバー付き）", src:"https://www.jolly-pasta.co.jp/menu/"},
  kamakura:{b:1265, m:"厚切りベーコンのカルボナーラ鎌倉風（単品）", src:"https://www.pricey.jp/web/articles/2145"},
  mitaya:{b:2310, m:"お昼のステーキ料理（90g、ハム・スープ・サラダ・ご飯・デザートかコーヒー付き）", src:"https://www.hotpepper.jp/strJ000023802/lunch/"},
  matsuya:{b:600, m:"牛めし並盛（480円、みそ汁付き）に生野菜", src:"https://www.matsuyafoods.co.jp/matsuya/menu/gyumeshi/gyumeshi_hp_261013.html"},
  sukiya:{b:650, m:"牛丼並盛（480円）にみそ汁とサラダ", src:"https://www.sukiya.jp/menu/in/gyudon/100100/"},
  katsuya:{b:682, m:"カツ丼（梅）", src:"https://www.arclandservice.co.jp/katsuya/menu/"},
  yayoiken:{b:890, m:"しょうが焼定食（ご飯おかわり自由）", src:"https://www.yayoiken.com/menu_list/view/8/672"},
  tokutoku:{b:930, d:"カレーうどん", m:"ジャワ風カレーうどん（3玉まで同じ値段）", src:"https://joguru.info/%E3%80%90%E5%A4%A7%E9%98%AA%E3%81%AB%E7%88%86%E8%AA%95%EF%BC%81%E3%80%91%E3%81%86%E3%81%A9%E3%82%933%E7%8E%89%E5%90%8C%E4%B8%80%E4%BE%A1%E6%A0%BC%EF%BC%81%E3%80%8C%E5%BE%97%E5%BE%97-%E5%8C%97%E5%B7%BD/"},
  gusto:{b:860, d:"チーズINハンバーグ", m:"チーズINハンバーグランチ（ライス付き）", n:"値段は店ごとに769〜857円です。", src:"https://www.skylark.co.jp/gusto/menu/menu_category.html?cid=290"},
  washokusato:{b:1098, m:"平日ランチの選べるさと和膳", src:"https://gohangacha.com/articles/washoku-sato/"},
  sushiro:{b:1500, m:"120円の皿を中心に、値段の違う皿も混ぜて約10皿", n:"いちばん安い皿は120円です。", src:"https://www.akindo-sushiro.co.jp/shop/detail.php?id=1955"},
  burgerking:{n:"ワッパー単品は690円です。予算はセットの目安です。", src:"https://www.leanwisdom.com/economy/baagaakinguneage-85749/"},
  hokkahokka:{b:530, m:"のり弁当（持ち帰り）", src:"https://gourmet.watch.impress.co.jp/docs/news/2137157.html"},
  konnichitei:{b:867, d:"板そば", m:"板そば（一尺）", src:"https://nekonko2.com/konnichitei/"},
  minatometro:{n:"持ち帰り専門で、店内では食べられません。にぎり寿司は1貫50円からです。", src:"https://minato.daiki-suisan.co.jp/"},
  kanya:{b:1320, m:"平日限定の日替わりランチ（黒毛和牛の俵ハンバーグ）", src:"https://kc8t112.gorp.jp/"},
  makotoya:{b:858, d:"牛白湯ラーメン", m:"牛白湯ラーメン", src:"https://www.makotofood.co.jp/menu/"},
  doutor:{b:820, m:"ミラノサンドAとブレンドコーヒー（S）", src:"https://www.doutor.co.jp/news/newsrelease/detail/20260701110453.html"},
  starbucks:{n:"ドリップコーヒー（Tall）は455円です。予算は目安です。", src:"https://neage-nenpyo.com/starbucks/"},
  ichiban:{b:1050, m:"ロースカツ定食（100g、ご飯・みそ汁・漬物付き）", n:"ご飯の大盛りが無料です。昼は行列ができます。", src:"https://ajinomise-ichiban1974.com/menu/"},
  keiji:{b:930, d:"鶏そば（醤油）", m:"鶏そば（醤油）", n:"15:30ごろは並ばずに入りやすいです。", src:"https://genjitsutouhi.com/tori-no-keiji-nakamozu-osaka/"},
  berry:{b:1050, m:"味玉つけ麺（普通、締めのご飯付き）", n:"麺の量（小150g・並200g・大300g）は同じ値段だそうです。開店前から並ぶこともあります。", src:"https://retty.me/area/PRE27/ARE87/SUB8701/100001613733/reports/"},
  marutoku:{b:980, m:"まる徳ラーメン", n:"昼はご飯付きで、生卵が食べ放題という口コミがあります。", src:"https://norman.jp/ramen/marutoku-sakai/"},
  jiro:{b:1000, m:"ラーメン（麺200g、ヤサイ・アブラなどの増しは無料）", n:"連日行列ができます。", src:"https://retty.me/area/PRE27/ARE87/SUB8701/100001410764/"},
  berashio:{b:920, d:"なかもずホワイト", m:"なかもずホワイト", n:"学生は替え玉が無料です。昼は行列ができることがあります。", src:"https://ameblo.jp/odamari2424/entry-12940986322.html"},
  menyamozu:{b:780, d:"とん骨魚介つけ麺", m:"とん骨魚介つけ麺", n:"油そば500円、中華そば680円からと安めです。", src:"https://www.hotpepper.jp/strJ001053597/food/"},
  hanten:{b:800, d:"中華定食", m:"中華定食", src:"https://www.hotpepper.jp/strJ000466623/food/"},
  tomy:{b:900, m:"オムライス", src:"https://ameblo.jp/kakeimania/entry-12959182533.html"},
  pho:{b:970, d:"スペシャル牛肉フォー", m:"スペシャル牛肉フォー", n:"焼き豚のバインミーは690円です。", src:"https://ameblo.jp/juggler-mizon/entry-12906463703.html"},
  baul:{b:1000, n:"チキン、ドライキーマ、海鮮グリーンなどのあいがけカレーです。平均の予算は1,000円前後です。"},
  mashimashi:{b:1000, d:"醤油ラーメン（G系）", m:"醤油ラーメン（並、麺200g）", src:"https://genjitsutouhi.com/nakamozu-mashimashi-osaka/"},
  keijiikka:{b:980, d:"濃厚ラーメン", m:"濃厚ラーメン", n:"2026年7月に、濃厚鶏白湯の泡系ラーメンの店にリニューアルしました。", src:"https://ameblo.jp/z3nya7rio-ds5f/entry-12971510131.html"},
  rikiyokozuna:{b:650, m:"スタミナラーメン", n:"特大の唐揚げも名物です。現金だけという情報があります。", src:"https://www.hotpepper.jp/strJ000466423/food/"},
  kizuna:{b:950, m:"鶏白湯（白・赤・黒・味噌から選ぶ）", n:"まぜそば（1,000円）は締めのご飯付きです。", src:"https://duramente-ramen.com/"},
  genzou:{b:869, d:"和風醤油中華そば", m:"和風醤油中華そば", src:"https://ameblo.jp/z3nya7rio-ds5f/entry-12875259886.html"},
  suraj:{b:1188, d:"チーズナンセット", m:"ランチのチーズナンセット", src:"https://www.hotpepper.jp/strJ000857841/food/"},
  ayo2:{b:690, d:"ネパールカレー", m:"ネパールカレー（並、200g、スープ付き）", n:"持ち帰りはさらに安くなります。", src:"https://ameblo.jp/fry2567/entry-12488604495.html"},
  karin:{b:1500, n:"毎日行列ができる老舗の中華です。昼の予算は1,000〜2,000円ほどで、今の値段は確認できていません。"},
  fukutei:{b:1000, n:"昼の予算は1,000円以内です。今の値段は確認できていません。"},
  kagushokudo:{b:1000, d:"週替わりの昼定食", m:"週替わりの昼定食（小鉢2つ付き）", n:"2026年8月にできた店です。朝7:00〜10:00の朝定食は700円、日替わり弁当は830円です。", src:"https://sakai-news.jp/newface/insyoku/20260902_a085_kagusyokudo"},
  ohirunootomo:{b:650, d:"唐揚げ弁当", m:"唐揚げ弁当（4個、持ち帰り）", n:"手作り弁当が約45種類あります。のり弁当は490円、日替わり弁当は540円からです。", src:"https://sakai-news.jp/newface/insyoku/20250420-pr_a078_otomo"},
  udonroad:{d:"かすうどん", n:"かすうどんや月見うどん、串揚げがあります。昼の予算は1,000円未満です。"},
  otonoya:{b:1000, g:"お好み焼き", d:"お好み焼き・焼きそば", m:"お好み焼きか焼きそば1枚", n:"PayPay が使えます。今の値段は確認できていません。"},
  umauma:{g:"定食", d:"ハンバーグ・から揚げ定食", m:"ハンバーグかから揚げの定食", img:"ichifuji.jpg", n:"昼は定食、夜は居酒屋です。昼の予算は1,000円未満です。"},
  numataya:{g:"うどん・そば", d:"細打ちうどん・そば", m:"うどんかそば1杯", img:"soba.jpg", n:"昼はおにぎり2個かおでん2品が無料という口コミがあります。"},
  birthcoffee:{b:1188, d:"玉子トースト", m:"玉子トーストとドリンク", n:"駅の改札前にあり、朝8:00から開いています。", src:"https://ameblo.jp/norinoribenben20072000/entry-12974589479.html"},
  farmers:{b:1700, d:"ローストビーフ丼", m:"ローストビーフ丼", n:"自家製ローストビーフが名物で、持ち帰りもできます。", src:"https://www.farmerscafe-mozu.com/menus"},
  umeumecafe:{b:1500, d:"ランチプレート", m:"野菜と発酵食のランチプレート", n:"昼の予算は1,000〜2,000円ほどです。"},
  yurinomori:{b:1200, d:"Yuri no moriプレート", m:"Yuri no moriプレート", n:"持ち帰りの弁当（1,000円）もあります。", src:"https://madeinlocal.jp/area/sakai-senshu/gourmet/163"},
  soupcafe:{b:1000, d:"ハンバーグロコモコプレート", m:"ハンバーグロコモコプレート（スープ付き）", src:"https://mamaoasis.net/37679.html"},
  chouchou:{b:638, d:"サンドイッチ・パン", m:"パストラミポークとブリーチーズのサンド（390円）とバリバリクリームパン（248円）", src:"https://ameblo.jp/usbay01/entry-12950587679.html"}
};
// サイトの作成者がその店で撮った写真（photos/<id>.jpg）
const OWN_PHOTOS = ["marutoku","poco","berashio","menyamozu","jolly","kamakura","otonoya","farmers","umeumecafe","yurinomori","soupcafe","kuerokuera","panda","ishinoue","bell","journey","g831","chouchou"];
for (const shop of shops) {
  if (OWN_PHOTOS.includes(shop.id)) { shop.img = shop.id + ".jpg"; shop.kind = "own"; }
}
for (const shop of shops) {
  const p = PRICE[shop.id];
  if (!p) continue;
  if (p.b) shop.budget = p.b;
  if (p.m) shop.meal = p.m;
  if (p.d) shop.dish = p.d;
  if (p.g) shop.genre = p.g;
  if (p.img) { shop.img = p.img; shop.kind = "image"; }
  if (p.n) shop.note = [shop.note, p.n].filter(Boolean).join("");
  if (p.src) shop.priceSource = p.src;
}
const WEEK = "月火水木金土日";
function dayLabel(days) {
  if (days.length === 7) return "毎日";
  const idx = [...days].map(d => WEEK.indexOf(d));
  const run = idx.every((v, i) => i === 0 || v === idx[i - 1] + 1);
  return run && days.length > 2 ? days[0] + "〜" + days[days.length - 1] : [...days].join("・");
}
function readWeek(shop) {
  const periods = [], labels = [], closed = [];
  let allDay = 0;
  for (const part of shop.wk.split(";")) {
    const [days, text] = part.split("=");
    if (text === "定休") { closed.push(days); continue; }
    if (text === "24h") { periods.push([days, "00:00", "24:00"]); labels.push(dayLabel(days) + " 24時間"); allDay += days.length; continue; }
    const ranges = text.split(",").map(r => r.split("-"));
    for (const [from, to] of ranges) {
      const pad = t => t.replace("翌", "").padStart(5, "0");
      periods.push([days, pad(from), pad(to)]);
    }
    labels.push(dayLabel(days) + " " + ranges.map(([from, to]) => from + "〜" + to).join("・"));
  }
  shop.periods = periods;
  shop.hours = allDay === 7 ? "24時間" : labels.join("／") + (closed.length ? "／" + dayLabel([...WEEK].filter(d => closed.join("").includes(d)).join("")) + " 定休" : "");
}
for (const shop of shops) {
  if (shop.wk) readWeek(shop);
  if (shop.img) shop.photo = true;
  if (shop.photo && !shop.kind) shop.kind = "same";
  if (!shop.short) shop.short = shop.name;
  if (!shop.address) shop.address = "";
  if (shop.g) shop.gmap = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([shop.name, shop.branch].filter(Boolean).join(" ")) + "&query_place_id=" + shop.g;
  if (!shop.source) shop.source = shop.gmap || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([shop.name, shop.branch, "堺市"].filter(Boolean).join(" "));
  if (shop.osm && !shop.locationSource) shop.locationSource = "https://www.openstreetmap.org/" + shop.osm;
  // 徒歩は B7棟から店までの実際の道のり（WALK_M）を分速75mで割って切り上げる。
  // WALK_M にない店だけ、直線距離の1.3倍で概算する。
  const dy = (shop.coords[0] - 34.5454641) * 111000, dx = (shop.coords[1] - 135.5028575) * 91600;
  shop.walkM = WALK_M[shop.id] || Math.round(Math.hypot(dx, dy) * 1.3);
  shop.walk = Math.ceil(shop.walkM / 75);
}
