// Korean, Japanese, English. Shared media stay mounted when the language changes.
export const shotCopy = {
  trackingProblem: ["벽을 가릴 때 밀리는 패치","遮蔽によるパッチのずれ","Patch drift during occlusion"],
  trackingSolution: ["구간별로 추적 영역 변경","区間ごとに追跡範囲を変更","Separate tracking regions for each segment"],
  shadowProblem: ["클린업 과정에서 사라진 그림자","クリーンアップで消えた影","Shadow lost during cleanup"],
  shadowSolution: ["원본 그림자 분리 및 매트 복원","元の影の抽出とマットの修復","Isolating the shadow and repairing its matte"],
  faceProblem: ["표정에 따라 달라지는 주름의 위치","表情に伴うしわの移動","Facial lines shift with expression"],
  faceSolution: ["얼굴 움직임을 따라가는 개별 마스크","顔の動きに追従する部位別マスク","Individual masks that follow facial movement"],
  testProblem: ["프레임 간 일관성 저하","フレーム間のばらつき","Inconsistent results across frames"],
  testIssue: ["CopyCat을 활용해 디에이징을 시도했지만, 얼굴의 크기와 표정이 달라지면서 일부 영역의 색상과 질감이 불안정해졌습니다. 목 부분에는 보정 영역의 경계가 드러났습니다.","CopyCatで若返りを試みましたが、顔の大きさや表情が変わると、一部の色や質感にばらつきが生じました。首元には補正範囲の境界も残りました。","As the face changed size and expression in my CopyCat test, color and texture fluctuated in parts of the face. A visible edge appeared at the base of the neck."],
  testNeck: ["목 아래에 드러난 보정 경계","首元に残った補正の境界","Visible edge at the base of the neck"],
  testColor: ["눈썹 주변의 변색과 입술 색상 변화","眉の周りの変色と唇の色の変化","Discoloration around the brow and a shift in lip color"],
  testSolution: ["WHIK Studio의 Face Map과 부위별 패치 합성","WHIK StudioのFace Mapと部位別の合成","WHIK Studio Face Map and selective patching"],
  whikStep: ["WHIK Studio의 Face Map으로 디에이징 소스를 제작했습니다. 얼굴의 움직임과 원래 피부 질감을 살리기 위해 원본과 비교하며 필요한 부분만 골라 Nuke에서 합성했습니다.","WHIK StudioのFace Mapで若返り用の素材を作成しました。表情と肌の質感を保つため、元映像と比較しながら必要な部分だけをNukeで合成しました。","I created a de-aged plate with Face Map in WHIK Studio. I compared it with the original and composited selected areas in Nuke to retain facial movement and skin texture."],
  whikLabel: ["WHIK Studio · Face Map — 머리카락 경계 왜곡 (6.12초)","WHIK Studio · Face Map — 髪の輪郭のゆがみ（6.12秒）","WHIK Studio · Face Map — Hair distortion (6.12 s)"],
  washRender: ["렌더 · 00:04", "レンダー · 00:04", "Render · 00:04"],
  washWire: ["와이어 · 렌더 시점", "ワイヤー · レンダー視点", "Wireframe · Render camera"],
  room: ["Compositing / 세탁소", "Compositing / コインランドリー", "Compositing / Laundromat"],
  model: ["세탁소 공간 제작", "コインランドリーのモデリング", "Building the laundromat"],
  modelA: [
    "영화 〈에브리씽 에브리웨어 올 앳 원스〉의 세탁소 장면을 참고해 공간 배치와 카메라 구도를 맞췄습니다. Maya에서 세탁기와 작업대, 벽과 바닥을 모델링하고 Substance 3D Painter로 재질을 만들었습니다.",
    "映画『エブリシング・エブリウェア・オール・アット・ワンス』のコインランドリーのシーンを参考に、洗濯機の配置とカメラの構図を合わせました。Mayaで洗濯機や作業台、壁、床をモデリングし、Substance 3D Painterで質感を作り込みました。",
    "I used the laundromat scene in Everything Everywhere All at Once as a reference for the washer layout and camera framing. I modeled the washers, folding tables, walls and floor in Maya and textured them in Substance 3D Painter."
  ],
  modelB: [
    "V-Ray로 렌더링한 배경과 같은 Maya 카메라를 Nuke로 가져왔습니다. 키잉한 인물을 3D Card에 배치하고 발밑에 접지 그림자를 더했습니다.",
    "V-Rayで背景をレンダリングした時と同じMayaカメラをNukeに読み込みました。キーイングした人物を3Dカードに配置し、足元に接地影を加えました。",
    "I brought the Maya camera from the V-Ray render into Nuke, placed the keyed performer on a 3D card and added a contact shadow under her feet."
  ],
  fallback: ["이 환경에서는 세탁소의 렌더와 와이어 이미지를 볼 수 있습니다.", "この環境ではレンダリング画像とワイヤーフレーム画像を表示します。", "This device is showing the render and wireframe stills."],
  night: ["정전 전후의 명암 변화", "停電前後の明暗", "The change in light during a blackout"],
  nightA: [
    "형광등이 꺼진 뒤에도 통로의 깊이가 느껴지도록 세탁소 전체를 푸른빛이 감도는 어두운 톤으로 보정했습니다.",
    "蛍光灯が消えた後も通路の奥行きが感じられるように、店内全体を青みのある暗いトーンに仕上げました。",
    "I gave the laundromat a dark, cool blue tone so the aisle would still have depth after the fluorescent lights went out."
  ],
  nightB: [
    "WHIK Studio의 Light Paint로 정전 후의 분위기를 잡고, Nuke에서 세탁기 금속 테두리의 하이라이트를 다듬었습니다.",
    "WHIK StudioのLight Paintで停電後の光の雰囲気を決め、Nukeで洗濯機の金属部分のハイライトを整えました。",
    "I used Light Paint in WHIK Studio to set the mood after the blackout, then refined the highlights on the metal rims of the washers in Nuke."
  ],
  day: ["정전 전", "停電前", "Power on"],
  outage: ["정전 직후", "停電直後", "Power off"],
  closeLight: ["닫기", "閉じる", "Close"],
  lightMood: ["조명 분위기 설정", "光の雰囲気づくり", "Setting the mood"],
  highlights: ["금속 하이라이트 보정", "金属のハイライト調整", "Refining metal highlights"],
  relight: ["인물 라이팅 보정", "人物のライティング調整", "Lighting the performer"],
  relightA: [
    "정전 전에는 인물의 피부와 의상 색을 배경에 맞춘 뒤 이마와 어깨에 빛이 닿도록 밝기를 조절했습니다.",
    "停電前は肌や衣服の色を背景に合わせた後、額や肩に光が当たるよう、明るさを調整しました。",
    "With the lights on, I matched the skin and clothing to the room, then brought out the light on her forehead and shoulders."
  ],
  relightB: [
    "정전 후에는 화면 왼쪽 세탁기의 빛을 기준으로 얼굴과 목, 재킷에 따뜻한 빛을 더했습니다. 반대편은 어둡게 남겨 빛의 방향이 드러나도록 했습니다.",
    "停電後は画面左の洗濯機の光を手がかりに、顔や首、ジャケットに暖色の光を加えました。反対側には影を残し、光の方向が伝わるようにしました。",
    "After the blackout, I used the light from the washer on the left to guide the warm light on her face, neck and jacket. I kept the far side in shadow to show where the light was coming from."
  ],
  afterOutage: ["정전 후", "停電後", "Power off"],
  correction: ["색 보정", "色補正", "Correction"],
  lightingDetail: ["조명 디테일", "照明の微調整", "Lighting Detail"],
  lightReflection: ["공간 조명과 반사", "室内の光と反射", "Light & Reflection"],
  humanLight: ["인물 라이팅", "人物のライティング", "Human Light"],
  tracking: ["구간 분리 트래킹", "区間別のトラッキング", "Tracking in two sections"],
  trackingA: [
    "카메라가 불규칙하게 움직이고 인물의 팔이 벽을 가리면서, 같은 영역만 계속 추적하면 벽 패치가 밀렸습니다.",
    "不規則なカメラの動きに加え、人物の腕で壁の一部が隠れるため、同じ範囲を追い続けるとパッチがずれました。",
    "Irregular camera movement and the boy’s arm obscuring the wall caused the patch to drift."
],
  trackingB: [
    "구간별로 잘 보이는 벽의 특징을 골라 Planar Tracking을 했습니다. Dissolve로 80프레임까지는 Track A를, 81프레임부터는 Track B를 적용해 Photoshop의 생성형 AI로 보수한 벽 패치와 원래 게시판을 합성했습니다.",
    "80フレーム目を境に区間を分け、それぞれで見えやすい壁の特徴を選んでプラナートラッキングを行いました。各区間のトラッキングデータをDissolveでつなぎ、80フレーム目までのTrack Aから81フレーム目以降のTrack Bに切り替えました。その動きに合わせ、Photoshopの生成AIで補修した壁のパッチと元の掲示板を合成しました。",
    "I split the planar track at frame 80 and chose visible features for each section. I used Dissolve to switch from Track A on frame 80 to Track B on frame 81. I used the motion to place the wall patch I made with Photoshop’s generative AI and composite the original board back in."
],
  early: ["왼쪽 벽의 벗겨진 페인트와 게시판 위 전선관", "左の壁の塗装の剥がれと掲示板上の配管", "Peeling paint on the left and the conduit above the board"],
  late: ["기존 두 영역에 게시판 오른쪽 아래의 흠집 세 곳 추가", "同じ2か所に掲示板の右下の傷3か所を追加", "The same two regions plus three marks below the right side of the board"],
  same: ["두 구간의 추적 영역을 같은 원본 프레임에 겹쳐 비교했습니다.", "比較のため、両区間のトラッキング範囲を同じ元映像のフレームに重ねています。", "Both sets of tracking regions are shown on the same source frame for comparison."],
  shadow: ["기존 그림자 복원", "元の影の復元", "Restoring the original shadow"],
  shadowA: [
    "벽을 클린업하면서 인물의 그림자도 함께 사라졌습니다. 원본의 밝기 차이로 그림자를 분리하자 벽이 파인 자리마다 그림자 매트에 구멍이 생겼습니다.",
    "壁をクリーンアップすると、人物の影も一緒に消えてしまいました。元映像の輝度差を使って影を抽出すると、壁の欠けに沿って影のマットに穴が開きました。",
    "Cleaning up the wall also removed the boy’s shadow. When I keyed the shadow from the original plate using luminance, the chips in the wall left holes in the matte."
  ],
  shadowB: [
    "FilterErode로 매트를 넓혔다가 다시 좁혀 작은 구멍을 메웠습니다. Blur로 그림자 경계를 부드럽게 만들고, TemporalMedian으로 일부 프레임에서 매트가 튀는 현상을 줄였습니다.",
    "FilterErodeでマットを一度広げてから縮め、小さな穴を埋めました。Blurで影の輪郭をぼかし、TemporalMedianで一部のフレームに生じるマットのちらつきを抑えました。",
    "I used FilterErode to expand the matte and then contract it to close small gaps. I softened the edges with Blur and used TemporalMedian to reduce flicker between frames."
  ],
  flat: ["클린업 후", "クリーンアップ後", "After cleanup"],
  shadows: ["그림자 복원 후", "影の復元後", "Shadow restored"],
  matte: ["매트 추출", "抽出", "Matte"],
  grow: ["확장", "拡張", "Expand"],
  shrink: ["축소", "収縮", "Contract"],
  soften: ["경계 완화", "ぼかし", "Soften"],
  stabilize: ["떨림 완화", "安定化", "Stabilize"],
  prevMatte: ["이전 단계", "前の工程", "Previous stage"],
  nextMatte: ["다음 단계", "次の工程", "Next stage"],
  face: ["얼굴 움직임에 대응하는 작업 영역 확보", "顔の動きに追従するマスクの作成", "Masks that follow the face"],
  faceA: ["Face Map에서 머리카락이 배경 쪽으로 늘어졌습니다. 얼굴만 골라 쓰려 해도 표정에 따라 눈 밑과 입가의 주름이 움직여 패치 위치를 계속 맞춰야 했습니다.","Face Mapでは髪が背景に向かって引き伸ばされました。顔の一部だけを使う場合も、表情に合わせて目の下や口元のしわを追う必要がありました。","Face Map stretched strands of hair into the background. Even when using only parts of the face, I needed to follow the lines under the eyes and around the mouth as the actor’s expression changed."],
  faceB: ["Nuke에서 미간, 양쪽 눈 밑, 인중과 입가에 각각 마스크를 만들고 부위별 움직임에 맞춰 조정했습니다.","Nukeで眉間、左右の目の下、鼻の下、口元にマスクを作り、それぞれの動きに合わせて調整しました。","In Nuke, I drew separate masks between the brows, under each eye, above the upper lip and at the corners of the mouth. I adjusted each mask to follow the local movement."],
  source: ["원본", "元映像", "Original plate"],
  retouched: ["최종 합성", "最終合成", "Final composite"],
  showAreas: ["패치 부위 보기", "パッチの範囲を表示", "Show patch areas"],
  hideAreas: ["패치 부위 숨기기", "パッチの範囲を非表示", "Hide patch areas"],
  beauty: ["얼굴 패치 및 피부 보정", "顔のパッチ合成と肌のレタッチ", "Blending patches and refining skin texture"],
  beautyA: [
    "디에이징 소스에서 잘라낸 작은 패치를 원본 위에 합성했습니다. 표정에 따라 패치의 위치와 경계, 주름을 완화하는 정도를 조절해 눈가와 입가의 움직임, 피부 결, 얼굴의 입체감을 살렸습니다.",
    "若返り用の素材から小さく切り出したパッチを元映像に重ねました。表情に合わせて位置や境界、しわを薄くする度合いを調整し、目元や口元の動き、肌の質感、顔の立体感を残しました。",
    "I composited small patches from the de-aged plate onto the original. As her expression changed, I adjusted each patch’s position, edge softness and blend to soften lines while preserving skin texture, facial volume and movement around the eyes and mouth."
  ],
  beautyB: [
    "목의 주름은 RotoPaint로 따로 완화하고 얼굴과 목의 피부 톤을 맞췄습니다. 마지막으로 배우의 인상이 달라지지 않도록 GridWarp로 윤곽을 조금만 다듬었습니다.",
    "首のしわはRotoPaintで個別に薄くし、顔と首の肌の色を合わせました。最後に、俳優の印象が変わらない範囲でGridWarpを使い、輪郭をわずかに整えました。",
    "I softened the neck lines separately with RotoPaint and matched the skin tones of the face and neck. I kept the final GridWarp adjustments subtle so the actor’s features stayed recognizable."
  ],
  neck: ["목 보정", "首の補正", "Neck cleanup"],
  skin: ["피부 톤 조정", "肌の色調整", "Skin tone"],
  lines: ["주름 완화", "しわの軽減", "Line softening"],
  contour: ["윤곽 보정", "輪郭の補正", "Contour refinement"],
  roto: ["인물 매트 제작", "人物マットの作成", "Building the subject matte"],
  rotoA: [
    "고개와 손이 서로 다른 속도로 움직여 얼굴과 목, 손가락, 소매를 각각의 로토 셰이프로 나눴습니다. 손가락이 겹치거나 소매의 윤곽이 바뀌는 프레임마다 스플라인을 조절해 합성용 알파 매트를 만들었습니다.",
    "顔と手の動く速さが異なるため、顔、首、指、袖をそれぞれ別のロトシェイプに分けました。指が重なったり袖の輪郭が変わったりするフレームでスプラインを調整し、合成用のアルファマットを作成しました。",
    "The head and hands move at different speeds, so I drew separate roto shapes for the face, neck, fingers and sleeves. I refined the splines frame by frame where the fingers overlapped or the sleeves changed shape to build the alpha matte for the composite."
  ],
  rotoB: [
    "뒷머리의 가는 가닥은 루마 키와 레드 채널 키를 조합해 살렸습니다. 머리카락과 기둥이 겹쳐 매트가 깜빡이는 구간은 기둥 일부까지 로토로 분리해 경계를 안정시켰습니다.",
    "後頭部の細い髪はルミナンスキーと赤チャンネルのキーを組み合わせて残しました。髪と柱が重なってマットがちらつく箇所では、柱の一部も含めて切り出し、輪郭を安定させました。",
    "I combined luminance and red-channel keys to retain fine strands of hair. Where the matte flickered against the column, I included a sliver of the original column in a separate roto shape to stabilize the edge."
  ],
  color: ["인물과 배경의 색감 조정", "人物と背景の色合わせ", "Matching the subject to the background"],
  colorA: [
    "새 배경의 빛에 맞춰 Grade로 인물의 밝기를 올리고 ColorCorrect로 채도를 살짝 높였습니다.",
    "新しい背景の光に合わせて、Gradeで人物を明るくし、ColorCorrectで彩度を少し上げました。",
    "I used Grade to brighten the subject and ColorCorrect to raise the saturation slightly."
  ],
  colorB: [
    "머리카락과 함께 남긴 기둥은 HueCorrect로 안쪽의 붉은 기를 줄이고 Grade로 바깥쪽을 어둡게 했습니다. 배경의 초점과 그레인도 원본에 맞춰 머리카락 경계가 자연스럽게 이어지도록 했습니다.",
    "髪と一緒に残した柱は、内側の赤みをHueCorrectで抑え、外側をGradeで暗くしました。背景のピントとグレインも元映像に合わせ、髪の輪郭を背景になじませました。",
    "On the retained strip of column, I reduced the red cast along the inner edge with HueCorrect and darkened the outer edge with Grade. I matched the background’s defocus and grain to the plate to blend the hairline into the shot."
  ],
  gradePlay: ["색보정 비교 재생", "カラー補正の比較を再生", "Play the color comparison"],
  gradePause: ["색보정 비교 일시 정지", "カラー補正の比較を一時停止", "Pause the color comparison"],
  gradeAfter: ["사선 안쪽 · 보정 후", "斜線の内側 · 補正後", "Inside the band · Graded"],
  gradeNote: [
    "바깥쪽은 최종 배경에 원본 인물을 합성해 보정 전 모습을 재구성했습니다.",
    "外側は、完成した背景に元の人物を重ねて補正前の状態を再現しました。",
    "Outside the band, the original subject is composited over the final background to recreate the ungraded view."
  ],
  compare: ["비교", "比較", "Compare"],
  beautyplay: ["얼굴 보정 과정 재생", "顔のレタッチ工程を再生", "Play the retouch breakdown"],
  beautypause: ["얼굴 보정 과정 일시 정지", "顔のレタッチ工程を一時停止", "Pause the retouch breakdown"],
  play: ["로토 셰이프 영상 재생", "ロトの映像を再生", "Play the roto clip"],
  pause: ["로토 셰이프 영상 일시 정지", "ロトの映像を一時停止", "Pause the roto clip"]
};
