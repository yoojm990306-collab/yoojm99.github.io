// Hours are listed in this order: total, modeling, texturing, lighting/rendering, Photoshop.
const entries = [
  ["game-controller", "Old Stationery Store", [48.5, 32, 13.5, 3], {
    ko: "80년대 한국의 문구점의 모습.",
    ja: "1980年代の韓国の文房具店。",
    en: "A Korean stationery store in the 1980s."
  }],
  ["toy", "Kokdu", [81, 60.5, 17.5, 3], {
    ko: "한국의 상여에 얹는 인형 '꼭두' 캐릭터.",
    ja: "韓国の伝統的な葬列で使われる輿を飾る人形「コクトゥ」のキャラクター。",
    en: "A character based on kokdu, the figurines that adorn traditional Korean funeral biers."
  }],
  ["tricycle", "Stray", [90.5, 53.5, 24, 13], {
    ko: "게임 Stray 속의 Midtown 한 장면.",
    ja: "ゲーム『Stray』に登場するミッドタウンの一場面。",
    en: "A scene from Midtown in the game Stray."
  }],
  ["key-ring", "Keyring", [33.5, 22.5, 8.5, 2.5], {
    ko: "걸그룹 뉴진스 버전의 다마고치를 Y2K 감성으로 연출.",
    ja: "ガールズグループNewJeansバージョンのたまごっちを、Y2K風に演出。",
    en: "A NewJeans edition Tamagotchi styled with a Y2K aesthetic."
  }],
  ["classroom", "Classroom", [40.5, 25.5, 10, 5], {
    ko: "모두가 떠나고 난 뒤 빈 교실.",
    ja: "みんなが帰ったあとの誰もいない教室。",
    en: "An empty classroom after everyone has left."
  }],
  ["carrier", "Carrier", [22.5, 10, 10.5, 2], {
    ko: "호그와트 기숙사 앞에 쌓여있는 캐리어.",
    ja: "ホグワーツの寮の前に積まれたスーツケース。",
    en: "Suitcases stacked outside a Hogwarts dormitory."
  }],
  ["burner", "Burner", [26.5, 15.5, 9.5, 1.5], {
    ko: "80년대 한국의 주방에서 사용되던 석유곤로.",
    ja: "1980年代の韓国の台所で使われていた石油コンロ。",
    en: "A kerosene stove used in Korean kitchens in the 1980s."
  }],
  ["laundry", "Everything Everywhere All at Once", [33.5, 23, 9.5, 1, 0.5], {
    ko: "영화 속 주인공이 운영하는 세탁소.",
    ja: "映画の主人公が営むコインランドリー。",
    en: "The laundromat run by the film’s protagonist."
  }],
  ["halloween", "Shining", [24.5, 12, 7, 3, 2.5], {
    ko: "영화 샤이닝 속 피가 흘러넘치는 엘리베이터.",
    ja: "映画『シャイニング』で血があふれ出すエレベーター。",
    en: "The elevator overflowing with blood in The Shining."
  }],
  ["flashlight", "Stranger Things", [25.5, 13.5, 9.5, 2, 0.5], {
    ko: "드라마 Stranger Things의 주요 소품들",
    ja: "ドラマ『ストレンジャー・シングス』の主要な小道具。",
    en: "Key props from the series Stranger Things."
  }],
  ["candy-machine", "Candy Machine", [57.5, 40.5, 13.5, 3.5], {
    ko: "할로윈 컨셉으로 눈알사탕이 들어있는 캔디머신.",
    ja: "目玉のキャンディーを詰めたハロウィーン仕様のキャンディーマシン。",
    en: "A Halloween candy machine filled with eyeball candies."
  }],
  ["glove", "Alita", [54.5, 39, 14, 1.5], {
    ko: "영화 속 알리타의 손.",
    ja: "映画に登場するアリータの手。",
    en: "Alita’s hand from the film."
  }],
  ["kakao-friends", "Kakao Friends", [14, 10, 2, 2]],
  ["pencil-sharpener", "Pencil Sharpener", [12, 5.5, 4, 2.5]],
  ["pole", "Street Pole", [36, 25, 8, 3]],
  ["remote-control", "Remote Control", [17.5, 11, 4, 2.5]],
  ["stand-light", "Oriental Stand Light", [18.5, 9.5, 5.5, 3.5]],
  ["subway-station", "Subway Station", [40.5, 24.5, 14, 2], {
    ko: "한국의 지하철 개찰구.",
    ja: "韓国の地下鉄の改札口。",
    en: "Ticket gates at a Korean subway station."
  }],
  ["vacuum", "Vacuum Cleaner", [61, 54.5, 5.5, 1]],
  ["espresso-machine", "Espresso Machine", [26, 16, 8, 2]],
  ["tape-measure", "Tape Measure", [45, 28.5, 13.5, 3]]
];

const hourLabels = ["Total", "Modeling", "Texturing", "Lighting/Rendering", "Photoshop"];

export const modelingWorks = entries.map(([id, title, hours, description]) => ({
  id, title, hours, description,
  image: `./assets/modeling/${id}-full.webp`,
  thumbnail: `./assets/modeling/${id}-thumb.webp`
}));

export function modelingText(work, language = document.documentElement.lang) {
  return work.description?.[language] ?? work.description?.ko ?? "";
}

export function renderModelingHours(list, work) {
  const rows = work.hours.map((hours, index) => {
    const row = document.createElement("div");
    const label = document.createElement("dt");
    const value = document.createElement("dd");
    label.textContent = hourLabels[index];
    value.textContent = `${hours}H`;
    row.append(label, value);
    return row;
  });
  list.replaceChildren(...rows);
}
