// Participation and shoot dates, independent of release or festival years.
function shortFilmCredits(t) {
  const director = t("미술감독", "美術監督", "Art director");
  const art = t("미술팀원", "美術部", "Art department");
  const production = t("제작팀원", "制作部", "Production crew");
  return [
    {
      id: "muin", title: t("무인", "無人", "Muin"),
      start: "2023.05.23", end: "06.10",
      director: "신시정", producer: "신시정", role: director,
      tasks: t("소품 제작 · 그래픽 · 의상", "小道具制作・グラフィック・衣装", "Prop making · Graphics · Costumes")
    },
    {
      id: "persona", title: t("사랑해, 너의 다른 인격", "愛してる、もう一人のあなた！", "I Love Your Alter Ego!"),
      start: "2023.05.20", end: "06.16",
      director: "이찬비", producer: "신창환", role: art,
      tasks: t("현장 진행", "撮影現場での進行", "On-set coordination")
    },
    {
      id: "shadow", title: t("타인의 그늘", "他人の影", "In Another’s Shadow"),
      start: "2022.08.27", end: "08.30", days: 4,
      director: "이은수", producer: "황주원", role: production,
      tasks: t("로케이션 헌팅 · 일촬표 작성", "ロケハン・撮影スケジュール表の作成", "Location scouting · Call sheets")
    },
    {
      id: "bitcoin", title: t("비트코인 하우스", "ビットコインハウス", "Bitcoin House"),
      start: "2022.07.25", end: "07.28", days: 4,
      director: "이소현", producer: "박예빈", role: art,
      tasks: t("그래픽 소품 제작", "グラフィック小道具制作", "Graphic props"),
      festivals: [
        [t("제24회 전주국제영화제 · 코리안시네마 단편 선정", "第24回全州国際映画祭 コリアンシネマ短編部門選出", "24th Jeonju International Film Festival · Korean Cinema shorts selection"),
          "https://www.indieground.kr/indie/movieLibraryView.do?seq=5924&type=D"],
        [t("제22회 피렌체한국영화제 · Corto Corti! 상영", "第22回フィレンツェ韓国映画祭 Corto Corti! 部門上映", "22nd Florence Korea Film Fest · Corto Corti! screening"),
          "https://koreafilmfest.com/en/film/grasping-at-straws/"]
      ]
    },
    {
      id: "fullcount", title: t("풀카운트", "フルカウント", "Full Count"),
      start: "2022.07.12", end: "07.15", days: 4,
      director: "이재환", producer: "기혜민", role: art,
      tasks: t("유니폼 제작 · 그래픽 소품 제작", "ユニフォーム・グラフィック小道具制作", "Uniforms · Graphic props"),
      festivals: [
        [t("도쿄국제단편영화제 선정", "東京国際短編映画祭 選出", "Tokyo International Short Film Festival · Official selection"),
          "https://www.hongik.ac.kr/kr/newscenter/news.do?article.offset=0&articleLimit=12&articleNo=78235&mode=view"],
        [t("제20회 청주국제단편영화제 상영", "第20回清州国際短編映画祭 上映", "20th Cheongju International Short Film Festival · Screening"),
          "https://asianfilmfestivals.com/2023/08/16/films-you-shouldnt-miss-cheongju-international-short-film-festival-2023/"],
        [t("제14회 부산평화영화제 · 공식경쟁 상영", "第14回釜山平和映画祭 公式コンペティション部門上映", "14th Busan Peace Film Festival · Official competition screening"),
          "https://bpff.kr/4ez2s3cv/?bmode=view&idx=161546119"]
      ]
    },
    {
      id: "life", title: t("우리가 살아가는 법", "私たちの生き方", "How We Live Our Life"),
      start: "2020.10.31", end: "11.01", days: 2,
      director: "김지원", producer: "남궁나연", role: director,
      tasks: t("로케이션 드로잉 · 세트 연출", "ロケ地のスケッチ・セット演出", "Location sketches · Set direction")
    },
    {
      id: "blank", title: t("공백", "空白", "The Blank"),
      start: "2020.07.12", end: "07.13", days: 2,
      director: "신시정", producer: "홍혜련", role: art,
      tasks: t("소품 제작 · 의상 정리", "小道具制作・衣装整理", "Prop making · Wardrobe support"),
      festivals: [[t("제26회 부산국제영화제 와이드 앵글 부문 선정", "第26回釜山国際映画祭 ワイド・アングル部門選出", "26th Busan International Film Festival · Wide Angle selection"),
        "https://www.biff.kr/kor/html/archive/arc_history_view.asp?kind=search&m_idx=53451&pyear=2021"]]
    }
  ];
}

export function catalog(t) {
  const credits = shortFilmCredits(t);
  const film = id => credits.find(record => record.id === id);
  const hongik = t("홍익대학교", "弘益大学", "Hongik University");
  const set = t("세트 디자인 · 그래픽", "セットデザイン・グラフィック", "Set design · Graphics");
  const concept = t("콘셉트 아트", "コンセプトアート", "Concept art");
  const setTools = "SketchUp · Enscape · Illustrator · Photoshop";
  const printTools = "Illustrator · Photoshop";
  const unreal = "Blender · Unreal Engine · Photoshop";
  return [
    {
      id: "papa", name: "PaPA",
      works: [
        {
          id: "sunsetting", title: t("선세팅", "ソンセッティング", "Seon Setting"),
          role: t("전시 아이덴티티 · 편집 디자인", "展示ビジュアル・エディトリアル", "Exhibition identity · Editorial design"),
          studio: "PaPA", team: false, tools: printTools + " · InDesign",
          images: ["pa-intro", "pa-4", "pa-5", "pa-6"]
        },
        {
          id: "bird", title: t("새의 선물", "鳥の贈りもの", "A Gift from a Bird"),
          role: set, studio: "PaPA", team: false, tools: setTools,
          images: ["pa-7", "pa-8", "pa-9", "pa-10"]
        },
        {
          id: "station", title: t("80년대 경찰서", "1980年代の警察署", "1980s Police Station"),
          role: set, studio: "PaPA", team: false, tools: setTools,
          images: ["pa-11", "pa-12"]
        },
        {
          id: "shrine", title: t("신기록", "シンギロク", "Singirok"),
          role: concept, studio: "PaPA", team: false, tools: "Procreate",
          images: ["pa-13"]
        },
        {
          id: "bookshop", title: t("기억의 서점", "記憶の書店", "Bookshop of Memories"),
          role: concept, studio: "PaPA", team: false, tools: "Photoshop",
          images: ["pa-14"]
        },
        {
          id: "museum", title: "Cafe Museum",
          role: t("메뉴 · 포스터 디자인", "メニュー・ポスター", "Menus · Posters"),
          studio: "PaPA", team: false, tools: printTools,
          images: ["pa-15"]
        },
        {
          id: "marry", title: t("내 남편과 결혼해줘", "私の夫と結婚して", "Marry My Husband"),
          role: t("소품 그래픽 · 일러스트", "小道具のグラフィック・イラスト", "Prop graphics · Illustration"),
          studio: "PaPA", team: false, tools: "Procreate",
          images: ["pa-16"]
        },
        {
          id: "dear", title: "Dear Name",
          role: t("소품 드로잉 · 패턴 디자인", "小道具のスケッチ・柄のデザイン", "Prop illustration · Pattern design"),
          studio: "PaPA", team: false, tools: t("손그림", "手描き", "Hand drawing") + " · Procreate · Illustrator",
          images: ["pa-17", "pa-18"]
        }
      ]
    },
    {
      id: "films", name: t("단편영화", "短編映画", "Short Films"), credits,
      works: [
        {
          ...film("life"),
          studio: hongik, team: true, tools: "Photoshop",
          images: ["uni-30", "uni-31", "uni-32", "uni-33"]
        },
        {
          ...film("persona"),
          studio: t("PaPA × 중앙대학교 첨단영상대학원", "PaPA × 中央大学先端映像大学院", "PaPA × Chung-Ang University"), team: true, tools: "SketchUp",
          images: ["pa-19", "pa-20", "pa-21"]
        }
      ]
    },
    {
      id: "unreal", name: "Unreal",
      works: [
        {
          id: "ark", title: t("Lost Ark 모작", "Lost Ark 模写", "Lost Ark Study"),
          label: t("에티버스", "Etevers", "Etevers"), role: t("레벨 디자인 · UI 디자인", "レベルデザイン・UIデザイン", "Level design · UI design"),
          studio: t("에티버스 러닝 국비 지원 교육", "Etevers Learning 職業訓練課程", "Etevers Learning training program"),
          team: true, teamName: "Team Wet Dog", period: "2024.07.01 – 2024.08.30", tools: unreal + " · Illustrator",
          images: [
            "ark-title", "ark-film",
            "ark-3", "ark-4", "ark-5", "ark-6", "ark-7", "ark-8", "ark-9", "ark-10", "ark-11", "ark-level-loghill",
            "ark-loading", "ark-ui-level-up", "ark-dungeon", "ark-kill",
            "ark-core", "ark-core-bp"
          ]
        },
        {
          id: "yeokgwi", title: t("역귀", "ヨックィ", "Yeokgwi"),
          label: t("소울엑스", "Soul X", "Soul X"), role: t("레벨 디자인", "レベルデザイン", "Level design"),
          studio: t("소울엑스 기업 실습", "Soul X 企業実習", "Industry training at Soul X") + " · Halloween Project",
          team: true, period: "2024.09.19 – 2024.11.11", tools: unreal,
          images: [
            "soul-0-cover", "soul-final", "soul-2-references", "soul-0925-conceptsketch", "soul-15-white-2",
            "soul-1002-texture", "soul-6-texture", "soul-6-modeling-3", "soul-6-texturing", "soul-materials", "soul-5-modeling-3",
            "soul-1004-props2", "soul-7-proplighting-4", "soul-7-proplighting-3",
            "soul-8-animation", "soul-animation", "soul-niagara", "soul-1008-bp3"
          ]
        }
      ]
    },
    {
      id: "hongik", name: t("홍익대", "弘益大学", "Hongik University"),
      works: [
        {
          id: "narki", title: t("나르키의 우물", "ナルキの井戸", "The Narki’s Well"),
          role: t("배경 · UI · 모션 그래픽", "背景・UI・モーショングラフィックス", "Environments · UI · Motion graphics"),
          studio: hongik, team: true, tools: "Cinema 4D · After Effects · Illustrator · TouchDesigner",
          images: ["uni-4", "uni-5", "uni-6", "uni-7", "uni-8"]
        },
        {
          id: "diptyque", title: t("딥티크 팝업스토어", "ディプティック ポップアップストア", "Diptyque Pop-up Store"),
          role: t("공간 디자인 · VMD", "空間デザイン・VMD", "Spatial design · Visual merchandising"),
          studio: hongik, team: false, tools: "SketchUp · Photoshop · Illustrator",
          images: ["uni-9", "uni-10", "uni-11", "uni-12", "uni-13", "uni-14", "uni-15", "uni-16", "uni-17"]
        },
        {
          id: "neuru", title: t("느루", "ヌル", "Neuru"),
          role: t("제로웨이스트 편집숍 · UI 디자인", "ゼロウェイストショップ・UIデザイン", "Zero-waste shop · UI design"),
          studio: hongik, team: true, tools: printTools + " · Adobe XD",
          images: ["uni-18", "uni-19", "uni-20", "uni-21", "uni-22", "uni-23"]
        },
        {
          id: "typewriter", title: t("공병우 타자기 인포그래픽", "コン・ビョンウのハングルタイプライター", "Gong Byung-woo’s Typewriter"),
          role: t("정보 디자인", "インフォグラフィック", "Infographic"),
          studio: hongik, team: false, tools: "Illustrator",
          images: ["uni-24", "uni-25"]
        },
        {
          id: "mujeong", title: "無情",
          role: t("배경 일러스트 · AR 필터", "背景イラスト・ARフィルター", "Background illustration · AR filter"),
          studio: hongik, team: true, tools: "Photoshop · Spark AR",
          images: ["uni-26", "uni-27", "uni-28", "uni-29"]
        }
      ]
    }
  ];
}
