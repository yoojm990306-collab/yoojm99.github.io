const translations = {
  en: {
    description: "Ja Min Yu’s portfolio in VFX compositing, 3D modeling, and film art.",
    skipLink: "Skip to content",
    navigation: "Main navigation",
    aboutLink: "About Ja Min Yu",
    language: "Site language",
    heroIntro: "The personal portfolio of Ja Min Yu, a compositor exploring live-action VFX, 3D modeling, and production design.",
    playFullReel: "Play the full showreel, 1 minute 17 seconds",
    preview: "Opening preview",
    previewPosition: "Preview playback position",
    previewKeyboard: "Press Space to play or pause the preview.",
    projectPicker: "Select a compositing project",
    compositing: "Compositing",
    compare: "Compare before and after",
    breakdown: "Breakdown",
    period: "Period",
    projectType: "Type",
    personalWork: "Personal project",
    toolsLabel: "Tools",
    viewProcess: "View the process",
    toolExampleAlt: "The Nuke node graph and the Selective Precomp settings window",
    viewToolDetails: "View features",
    downloadToolScript: "Download script",
    toolDemo: "Tool demo",
    toolSteps: "How to use it",
    backToProject: "Back to project",
    processTitle: "Making process",
    processIntro: "A closer look at how the shot was built, step by step.",
    processVideo: "Project video",
    processSteps: "Production steps",
    playFinal: "Play final shot",
    modeling: "3D Modeling",
    modelGalleryIntro: "Browse objects and spaces, then open a work to see it up close.",
    modelGallery: "3D modeling works gallery",
    modelPrevious: "Previous",
    modelNext: "Next",
    modelPosition: "Select a modeling work",
    modelOpen: "View project",
    modelEnvironment: "Environment",
    modelProp: "Prop",
    modelBack: "Back to gallery",
    modelOverview: "About this work",
    modelOtherWorks: "More works",
    stationeryWireAlt: "Wireframe of the stationery storefront and arcade cabinets",
    stationeryReset: "Reset view",
    stationeryLoading: "Loading the 3D model…",
    stationeryError: "The 3D model could not be displayed in this browser.",
    stationeryControls: "Drag to rotate. Hold the middle mouse button and drag to pan. Click the viewer and scroll, or pinch to zoom.",
    stationeryTouch: "Swipe sideways to rotate. Pinch to zoom or drag with two fingers to pan.",
    stationeryModes: "Display mode",
    stationeryTexture: "Texture",
    stationeryClayMode: "Clay",
    stationeryWireMode: "Wire",
    stationeryModeLoading: "Loading display mode…",
    stationeryModeError: "This display mode could not load. Select it again to retry.",
    stationeryTextureNote: "A real-time view using the original textures on the Maya scene’s UVs.",
    modelImage: "Maya render of Gurren Lagann and its hangar through an observation window",
    mayaRender: "Maya render",
    modelTitle: "Gurren Lagann and the Hangar",
    modelNotes: "I modeled Gurren Lagann, the hangar, and the observation window, then created their surface materials.",
    seeComposite: "View the composite",
    filmArt: "Film Art Department",
    shortFilm: "Short film",
    artDirector: "Art Director",
    directionNotes: "Location drawings and set direction",
    artDepartment: "Art Department",
    artNotes: "Art department work on the short film",
    graduationShow: "Graduation exhibition",
    papaTitle: "PaPA Portfolio",
    academyProject: "Academy project",
    papaNotes: "Set design, concept art, and graphic design",
    about: "About",
    aboutRole: "VFX Compositor",
    aboutText: "I’m drawn to the way people from different disciplines bring their skills and perspectives together to create a single work. Drawing on my experience in film art departments and 3D production, I want to explore new ways of telling stories through compositing.",
    contact: "Contact",
    contactIntro: "For project inquiries, collaborations, or questions about my work, feel free to get in touch by email.",
    backToTop: "Back to top",
    close: "Close",
    pickShot: "Select a shot",
    playVideo: "Play video",
    comparisonDivider: "Divider between the original footage and the composite",
    comparisonPosition: "Comparison video playback position",
    comparisonHelp: "Original footage on the left and the composite on the right. Drag the divider while the video plays.",
    comparisonError: "The comparison video could not be loaded.",
    play: "Play",
    pause: "Pause",
    backToShot: "Back to the shot",
    backToReel: "Back to the showreel",
    seconds: " s",
    hangar: {
      summary: "I composited researchers and window reflections into a 3D hangar.",
      steps: [
        "Projected the rendered image onto geometry and animated the camera.",
        "Adjusted brightness and color independently using the diffuse, specular, and reflection passes.",
        "Placed the keyed researchers and added fog, glass reflections, and grain."
      ]
    },
    laundromat: {
      summary: "I composited a performer into a 3D laundromat and crafted the lighting for a power cut.",
      steps: [
        "Combined render passes to build the laundromat interior and the metallic finish of the machines.",
        "Keyed the performer and matched their color and lighting to the environment.",
        "Created the blackout with a day-for-night treatment, then added reflections on the machines and light on the performer."
      ]
    },
    cleanup: {
      summary: "I cleaned up the wall, restored the original noticeboard, and replaced the poster.",
      steps: [
        "Tracked the noticeboard and wall to match the restored elements to the camera movement.",
        "Composited the new posters and rotoscoped the person and papers where they crossed the cleanup area.",
        "Isolated the person’s shadow from the original footage and composited it back onto the wall and noticeboard."
      ]
    },
    "de-aging": {
      summary: "I retouched wrinkles, skin tone, and contours on the face and neck.",
      steps: [
        "Retouched the skin on the neck and evened out the facial skin tone.",
        "Softened wrinkles and refined facial detail.",
        "Adjusted the facial contours and compared the results at each stage."
      ]
    },
    roto: {
      summary: "I isolated the performer and preserved fine hair detail for a background replacement.",
      steps: [
        "Adjusted roto splines to follow the movement of the face, hands, and clothing.",
        "Overlaid the splines on the source to check that they followed the subject’s outline.",
        "Composited the isolated subject onto the replacement background."
      ]
    },
    "selective-precomp": {
      summary: "I built this tool with the Nuke Python API to solve a problem with standard Precomp creation. It adds Input nodes only at the nodes and ports I specify.",
      features: [
        "Create Input nodes only at registered ports",
        "Preserve internal connections and node layout",
        "Check for missing external connections and duplicate ports",
        "Choose the active output and set up EXR renders"
      ],
      caseStudy: {
        background: {
          title: "Why I built it",
          description: "When I group nodes into a Nuke Precomp, unused ports can become Input nodes and show up on the Precomp in the main graph. I wanted to decide exactly which ports would accept an external connection.",
          caption: "The test shot combines researchers keyed with Roto and Keylight with a hangar plate using Transform and Merge."
        },
        inputs: {
          title: "Register the nodes and ports",
          description: "The tool captures the scope of the precomp first. Register a node, port number, and input name, and the tool creates an Input at that exact location. It checks for duplicate ports and rejects registrations that would overwrite internal connections.",
          caption: "Registering port 1 on Keylight2 as an external input in the test shot."
        },
        layout: {
          title: "Preserve connections and layout",
          description: "The tool copies the selection into a temporary group and restores the internal wires and node positions. It stops if an external connection is missing from the input list. After reloading the exported .nk file, it checks the Input count and node layout.",
          caption: "The exported script adds the registered Input while preserving the original keying graph layout."
        },
        output: {
          title: "Choose an output and render EXR",
          description: "Each registered output gets an EXR Write node. The Precomp in the main script can select the active output and reconnect downstream nodes to it. Once rendered, the Precomp reads the cached EXR sequence.",
          caption: "In the main graph, the cached Precomp feeds the Transform and final Merge."
        }
      },
      steps: [
        "Select the nodes to include in the precomp, then run Selective Precomp.",
        "Use Add selected Input to specify the node and port, and Add selected Output to register an output node.",
        "Set the script and EXR paths, choose how to handle the original nodes, then click Create Precomp.",
        "Render the active output, enable Read file on the Precomp, and check the result in the final composite."
      ]
    }
  },
  ja: {
    description: "ユ・ジャミンのVFXコンポジット、3Dモデリング、映画美術のポートフォリオ。",
    skipLink: "本文へ移動",
    navigation: "メインメニュー",
    aboutLink: "ユ・ジャミンのプロフィール",
    language: "サイトの言語",
    heroIntro: "実写VFX、3Dモデリング、映画美術に取り組むコンポジター、ユ・ジャミンのポートフォリオです。",
    playFullReel: "ショーリール全編を再生、1分17秒",
    preview: "オープニングプレビュー",
    previewPosition: "プレビューの再生位置",
    previewKeyboard: "スペースキーでプレビューを再生・一時停止できます。",
    projectPicker: "コンポジット作品を選択",
    compositing: "コンポジット",
    compare: "合成前後を比較",
    breakdown: "作業工程",
    period: "期間",
    projectType: "区分",
    personalWork: "個人制作",
    toolsLabel: "ツール",
    viewProcess: "制作過程を見る",
    toolExampleAlt: "NukeのノードグラフとSelective Precompの設定ウィンドウ",
    viewToolDetails: "機能を見る",
    downloadToolScript: "スクリプトをダウンロード",
    toolDemo: "動作デモ",
    toolSteps: "使い方",
    backToProject: "作品に戻る",
    processTitle: "制作過程",
    processIntro: "ショットが完成するまでの工程を紹介します。",
    processVideo: "作品映像",
    processSteps: "制作の流れ",
    playFinal: "完成カットを再生",
    modeling: "3Dモデリング",
    modelGalleryIntro: "小物や空間をめくりながら、気になる作品を詳しくご覧ください。",
    modelGallery: "3Dモデリング作品ギャラリー",
    modelPrevious: "前へ",
    modelNext: "次へ",
    modelPosition: "モデリング作品を選択",
    modelOpen: "作品の詳細を見る",
    modelEnvironment: "環境",
    modelProp: "プロップ",
    modelBack: "ギャラリーに戻る",
    modelOverview: "作品について",
    modelOtherWorks: "ほかの作品",
    stationeryWireAlt: "文房具店とアーケード筐体のワイヤーフレーム",
    stationeryReset: "視点をリセット",
    stationeryLoading: "3Dモデルを読み込み中…",
    stationeryError: "このブラウザーでは3Dモデルを表示できません。",
    stationeryControls: "ドラッグで回転。ホイールボタンを押しながらドラッグで移動。ビューアーをクリックしてスクロール、またはピンチでズームできます。",
    stationeryTouch: "左右にスワイプして回転。2本指で拡大・縮小や移動ができます。",
    stationeryModes: "表示モード",
    stationeryTexture: "テクスチャ",
    stationeryClayMode: "クレイ",
    stationeryWireMode: "ワイヤー",
    stationeryModeLoading: "表示モードを読み込み中…",
    stationeryModeError: "表示モードを読み込めませんでした。もう一度選択してください。",
    stationeryTextureNote: "MayaシーンのUVに元のテクスチャを適用したリアルタイム表示です。",
    modelImage: "観察窓越しに見えるグレンラガンと格納庫のMayaレンダー",
    mayaRender: "Mayaレンダー",
    modelTitle: "グレンラガンと格納庫",
    modelNotes: "グレンラガン本体、格納庫、観察窓をモデリングし、表面のマテリアルを制作しました。",
    seeComposite: "この作品の合成を見る",
    filmArt: "映画美術",
    shortFilm: "短編映画",
    artDirector: "美術監督",
    directionNotes: "ロケーションのドローイング、セットの演出",
    artDepartment: "美術部",
    artNotes: "短編映画の美術を担当",
    graduationShow: "卒業制作展",
    papaTitle: "PaPAポートフォリオ",
    academyProject: "アカデミー制作",
    papaNotes: "セットデザイン、コンセプトアート、グラフィックデザイン",
    about: "プロフィール",
    aboutRole: "ユ・ジャミン · VFXコンポジター",
    aboutText: "異なる分野の技術や視点が集まり、一つの作品が生まれる過程に魅力を感じています。映画美術と3D制作の経験を生かし、コンポジットを通じて表現の可能性を広げていきたいと考えています。",
    contact: "お問い合わせ",
    contactIntro: "制作のご相談やポートフォリオについてのご質問は、メールでお気軽にご連絡ください。",
    backToTop: "ページ上部へ",
    close: "閉じる",
    pickShot: "比較するカット",
    playVideo: "映像を再生",
    comparisonDivider: "元の映像と合成結果の境界線",
    comparisonPosition: "比較映像の再生位置",
    comparisonHelp: "左が元の映像、右が合成結果です。再生中も境界線をドラッグできます。",
    comparisonError: "比較映像を読み込めませんでした。",
    play: "再生",
    pause: "一時停止",
    backToShot: "完成カットに戻る",
    backToReel: "ショーリールに戻る",
    seconds: "秒",
    hangar: {
      summary: "3Dの格納庫に研究員と観察窓の反射を合成しました。",
      steps: [
        "レンダー画像をジオメトリにプロジェクションし、カメラに動きを付けました。",
        "Diffuse、Specular、Reflectionの各パスを使い、要素ごとに明るさと色を調整しました。",
        "キーイングした研究員を配置し、フォグ、観察窓の反射、グレインを加えました。"
      ]
    },
    laundromat: {
      summary: "3Dのコインランドリーに人物を合成し、停電の瞬間を照明で演出しました。",
      steps: [
        "レンダーパスを合成し、コインランドリーの背景と洗濯機の金属の質感を作りました。",
        "人物をキーイングし、色とライティングを周囲の空間に合わせました。",
        "デイ・フォー・ナイトで消灯を演出し、洗濯機の反射と人物に残る光を合成しました。"
      ]
    },
    cleanup: {
      summary: "壁を修復し、元の掲示板を合成し直してポスターを差し替えました。",
      steps: [
        "掲示板と壁をトラッキングし、復元した壁と掲示板をカメラの動きに合わせました。",
        "新しいポスターを合成し、クリーンアップ部分に重なる人物と紙をロトで復元しました。",
        "元の映像から人物の影を抽出し、壁と掲示板に合成し直しました。"
      ]
    },
    "de-aging": {
      summary: "顔と首のしわ、肌のトーン、輪郭を補正しました。",
      steps: [
        "首の肌と顔の肌トーンを補正しました。",
        "顔のしわを目立たなくし、肌のディテールを整えました。",
        "顔の輪郭を補正し、各工程の結果を比較しました。"
      ]
    },
    roto: {
      summary: "人物の輪郭と細い毛を切り分け、新しい背景に合成しました。",
      steps: [
        "顔、手、衣装の動きに合わせてロトのスプラインを調整しました。",
        "元の映像にスプラインを重ね、人物の輪郭に沿っているか確認しました。",
        "切り抜いた人物を差し替えた背景に合成しました。"
      ]
    },
    "selective-precomp": {
      summary: "標準のPrecomp作成時に不要なInputノードが増える課題に対し、指定したノードとポートにだけInputを作成するツールをNuke Python APIで制作しました。",
      features: [
        "指定したポートにだけInputを作成",
        "内部の接続とノードの配置を維持",
        "外部接続の登録漏れとポートの重複を確認",
        "使用する出力の選択とEXRレンダー設定"
      ],
      caseStudy: {
        background: {
          title: "制作のきっかけ",
          description: "Nukeで複数のノードをPrecompにまとめると、未接続のポートにもInputノードが作成され、メインのノードグラフに使わない入力まで表示されることがあります。外部素材をつなぐポートだけを自分で指定できるように設計しました。",
          caption: "検証に使った格納庫のショット。RotoとKeylightで人物を切り抜き、TransformとMergeで背景に合成しました。"
        },
        inputs: {
          title: "入力ノードとポートを指定",
          description: "最初にプリコンプの対象範囲を確定します。その範囲内でノード、ポート番号、入力名を登録すると、指定箇所にだけInputが作成されます。ポートの重複や内部接続を上書きする設定は、生成前に検出します。",
          caption: "検証ショットでKeylight2のポート1を外部入力として登録した画面。"
        },
        layout: {
          title: "接続とノードの配置を維持",
          description: "選択範囲を一時グループに複製し、内部の接続とノードの位置を復元します。必要な外部接続が入力リストに未登録の場合は、生成を中断して知らせます。書き出した.nkを読み込み直し、Inputの数と配置も確認します。",
          caption: "書き出したスクリプト。登録したInputを追加し、元のキーイングツリーの配置を維持しています。"
        },
        output: {
          title: "出力の選択とEXRレンダー",
          description: "登録した出力ごとにEXR用のWriteノードを作成します。メインスクリプトのPrecompで使用する出力を選択し、後続ノードの接続を引き継げます。レンダー後はPrecompがキャッシュ済みのEXR連番を読み込みます。",
          caption: "メインのノードグラフで、レンダー済みのPrecompがTransformと最終Mergeにつながっています。"
        }
      },
      steps: [
        "プリコンプに含めるノードを選択し、Selective Precompを実行します。",
        "Add selected Inputで接続先のノードとポートを指定し、Add selected Outputで出力ノードを登録します。",
        "スクリプトとEXRの保存先、元のノードの扱いを設定し、Create Precompを押します。",
        "選択した出力をレンダリングし、PrecompのRead fileを有効にして最終合成で結果を確認します。"
      ]
    }
  }
};

const defaultCopy = new WeakMap();
const supportedLanguages = ["ko", "ja", "en"];
const storageKey = "portfolio-language";
const picker = document.querySelector("#site-language");
const requestedLanguage = new URLSearchParams(location.search).get("lang");
let savedLanguage;
try {
  savedLanguage = localStorage.getItem(storageKey);
} catch {
  // A shared language URL still works when browser storage is unavailable.
}
let language = [requestedLanguage, savedLanguage].find((value) => supportedLanguages.includes(value)) ?? "ko";

export function translate(key, fallback) {
  return translations[language]?.[key] ?? fallback;
}

export function localize(root = document) {
  for (const element of root.querySelectorAll("[data-i18n]")) {
    const attribute = element.dataset.i18nAttribute;
    if (!defaultCopy.has(element)) {
      defaultCopy.set(element, attribute ? element.getAttribute(attribute) : element.textContent);
    }
    const copy = translate(element.dataset.i18n, defaultCopy.get(element));
    if (attribute) element.setAttribute(attribute, copy);
    else element.textContent = copy;
  }
}

export function applyLanguage(value = language) {
  language = value;
  document.documentElement.lang = language;
  picker.value = language;
  localize();
}

export function onLanguageChange(updateContent) {
  picker.addEventListener("change", () => {
    applyLanguage(picker.value);
    const url = new URL(location.href);
    url.searchParams.set("lang", language);
    history.replaceState(history.state, "", url);
    try {
      localStorage.setItem(storageKey, language);
    } catch {
      // The URL preserves the selection when local storage is unavailable.
    }
    updateContent();
  });
}
