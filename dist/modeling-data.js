const entries = [
  ["game-controller", "Game Controller", "environment", "오래된 게임 상점 앞의 복잡한 거리 풍경.", "古いゲーム店の前に広がる、にぎやかな街角。", "A busy street corner outside an old game shop."],
  ["toy", "Halloween Toys", "prop", "어두운 밤 장면에 모여 있는 할로윈 장난감들.", "暗い夜のシーンに集まったハロウィンのおもちゃ。", "Halloween toys gathered in a dark night scene."],
  ["tricycle", "Tricycle", "environment", "네온빛이 비치는 골목에 세워진 삼륜차.", "ネオンが照らす路地に停められた三輪車。", "A three-wheeler parked in a neon-lit alley."],
  ["key-ring", "Key Ring", "prop", "푸른 소품들 사이에 놓인 작은 키링.", "青い小物に囲まれた小さなキーリング。", "A small key ring among blue accessories."],
  ["car-key", "Car Key", "prop", "차량의 표면 위에 놓인 두 개의 자동차 키.", "車の表面に置かれた二つの車の鍵。", "Two car keys resting on a vehicle surface."],
  ["classroom", "Classroom", "environment", "따뜻한 빛이 책상 사이로 들어오는 교실의 장면.", "机の間に暖かな光が差し込む教室のシーン。", "A classroom scene with warm light falling between the desks."],
  ["carrier", "Carrier", "environment", "벽돌 건물 앞에 쌓인 오래된 여행 가방.", "レンガ造りの建物の前に積まれた古いトランク。", "Weathered travel cases stacked outside a brick building."],
  ["burner", "Burner", "prop", "주방의 생활 소품 사이에 놓인 붉은 버너.", "台所の生活道具に囲まれた赤いバーナー。", "A red burner among everyday objects in a kitchen."],
  ["laundry", "Laundromat", "environment", "세탁기와 인물이 함께 놓인 오래된 세탁소 공간.", "洗濯機と人物が並ぶ、年季の入ったコインランドリー。", "A lived-in laundromat with washing machines and people."],
  ["halloween", "Halloween Corridor", "environment", "붉은 문과 어두운 흔적이 남은 복도의 분위기.", "赤い扉と暗い痕跡が残る廊下の雰囲気。", "A corridor with red doors and ominous marks."],
  ["flashlight", "Flashlight", "prop", "붉은 네온과 차가운 빛 사이에 놓인 손전등.", "赤いネオンと冷たい光の間に置かれた懐中電灯。", "A flashlight set between red neon and cool light."],
  ["candy-machine", "Candy Machine", "prop", "낡은 진열장 속 작은 캔디 머신.", "古い飾り棚に置かれた小さなキャンディマシン。", "A small candy machine on a vintage shelf."],
  ["glove", "Mechanical Glove", "prop", "금속 부품과 관절 구조가 드러나는 기계 장갑.", "金属のパーツと関節構造が見えるメカニカルグローブ。", "Mechanical gloves with visible joints and metal parts."],
  ["dryer", "Dryer", "prop", "오래된 책상 위의 드라이어와 작은 소품들.", "古い机の上のドライヤーと小物たち。", "A dryer and small objects on a worn desk."],
  ["fire-extinguisher", "Fire Extinguisher", "prop", "복도 벽면의 소화기와 주변 표면의 디테일.", "廊下の壁に設置された消火器と周囲のディテール。", "A fire extinguisher and the surrounding hallway details."],
  ["kakao-friends", "Kakao Friends", "prop", "초록빛 식물 사이에 놓인 작은 캐릭터 오브제.", "緑の植物の間に置かれた小さなキャラクターオブジェ。", "A small character object nestled among greenery."],
  ["pencil-sharpener", "Pencil Sharpener", "prop", "연필과 종이 옆에 놓인 금속 연필깎이.", "鉛筆と紙のそばに置かれた金属製の鉛筆削り。", "A metal pencil sharpener beside pencils and paper."],
  ["pole", "Street Pole", "prop", "길가에 세워진 오래된 기둥과 금속 표면.", "道端に立つ古いポールと金属の表面。", "A weathered street pole with worn metal surfaces."],
  ["remote-control", "Remote Control", "prop", "어두운 테이블 위의 리모컨과 전자기기.", "暗いテーブルの上のリモコンと電子機器。", "A remote control and electronics on a dark tabletop."],
  ["stand-light", "Stand Light", "prop", "창가의 따뜻한 빛을 받는 두 개의 스탠드 조명.", "窓辺の暖かな光を受ける二つのスタンドライト。", "Two standing lamps beside a warmly lit window."],
  ["subway-station", "Subway Station", "environment", "오래된 역의 개찰구와 안내 표지.", "古い駅の改札口と案内表示。", "Ticket gates and signage in an older station."],
  ["vacuum", "Vacuum Cleaner", "prop", "햇빛이 드는 실내에 세워진 청소기.", "日差しの入る室内に置かれた掃除機。", "A vacuum cleaner standing in a sunlit room."],
  ["espresso-machine", "Espresso Machine", "prop", "주방의 에스프레소 머신과 커피잔.", "キッチンのエスプレッソマシンとカップ。", "An espresso machine and a cup in a kitchen."],
  ["tape-measure", "Tape Measure", "prop", "작업 도구들 사이에 놓인 줄자와 금속 소품.", "作業道具に囲まれたメジャーと金属の小物。", "A tape measure and metal objects among workshop tools."]
];

export const modelingWorks = entries.map(([id, title, kind, ko, ja, en]) => ({
  id, title, kind, description: { ko, ja, en },
  image: `./assets/modeling/${id}-full.webp`,
  thumbnail: `./assets/modeling/${id}-thumb.webp`
}));

export function modelingText(work, language = document.documentElement.lang) {
  return work.description[language] ?? work.description.ko;
}
