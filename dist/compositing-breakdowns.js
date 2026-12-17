export const compositingBreakdowns = {
  hangar: [
    {
      stills: ["hangar-projection"],
      ko: ["3D 프로젝션과 카메라", "격납고, 그렌라간, 전경 관찰실의 렌더를 각각 FBX 지오메트리에 프로젝션했습니다. 세 요소를 한 씬에서 렌더해 카메라가 움직일 때 전경과 배경 사이의 깊이가 느껴지도록 했습니다.", "카메라 움직임을 적용한 격납고와 로봇"],
      ja: ["3Dプロジェクションとカメラ", "格納庫、グレンラガン、手前の観察室のレンダーを、それぞれFBXジオメトリに投影しました。ひとつのシーンでレンダリングし、カメラの動きに合わせて前景と背景の奥行きが出るようにしました。", "カメラの動きを適用した格納庫とロボット"],
      en: ["3D projection and camera", "I projected the hangar, Gurren Lagann, and the foreground observation room onto their respective FBX geometry. Rendering them in one scene created depth between the foreground and background as the camera moved.", "Hangar and robot after applying the camera move"],
    },
    {
      stills: ["hangar-passes"],
      ko: ["렌더 패스 조정", "Diffuse, Specular, Reflection 패스를 분리해 요소별 밝기와 색을 조절한 뒤 다시 합쳤습니다. 전경 관찰실의 보정 범위는 Cryptomatte로 제한했습니다.", "렌더 패스를 분리해 조정하는 브레이크다운"],
      ja: ["レンダーパスの調整", "Diffuse、Specular、Reflectionを分離し、要素ごとに明るさと色を調整してから再合成しました。手前の観察室はCryptomatteで調整範囲を限定しました。", "レンダーパスを分離して調整する工程"],
      en: ["Render pass adjustments", "I separated the diffuse, specular, and reflection passes, adjusted brightness and color for each element, and recombined them. Cryptomatte isolated the adjustments to the foreground observation room.", "Breakdown showing the separated render passes"],
    },
    {
      stills: ["hangar-researchers", "hangar-reflections"],
      ko: ["연구원과 관찰창 반사", "Higgsfield에서 연구원 소스를 수정·영상화하고 업스케일했습니다. Nuke에서는 Keylight로 인물 매트를 만들고, 인물과 반사 레이어의 위치·색·선명도를 맞춰 유리 질감과 합성했습니다.", "연구원을 키잉한 컷과 관찰창 반사를 더한 컷"],
      ja: ["研究員と観察窓の反射", "Higgsfieldで研究員の素材を調整し、動画化とアップスケールを行いました。NukeでKeylightを使って人物のマットを作り、人物と反射の位置、色、鮮明さを調整してガラスの質感に合わせました。", "研究員のキーイングと観察窓の反射を加えたカット"],
      en: ["Researchers and window reflections", "I modified, animated, and upscaled the researcher footage in Higgsfield. In Nuke, I pulled the mattes with Keylight and matched the position, color, and sharpness of the actors and their reflections to the window.", "Keyed researchers and the shot with window reflections"],
    },
    {
      stills: ["hangar-finish"],
      ko: ["안개와 렌즈 마무리", "안개 카드를 씬에 배치하고 깊이 기반 디포커스와 그레인을 더해 전경, 관찰창, 격납고를 한 쇼트로 정리했습니다.", "안개, 디포커스, 그레인을 더한 최종 합성"],
      ja: ["フォグとレンズの仕上げ", "フォグ用のカードを配置し、深度に応じたデフォーカスとグレインを加えて、前景、観察窓、格納庫をひとつのショットにまとめました。", "フォグ、デフォーカス、グレインを加えた最終合成"],
      en: ["Fog and lens finish", "I placed fog cards in the scene, then added depth-based defocus and grain to bring the foreground, observation window, and hangar together.", "Final composite with fog, defocus, and grain"],
    },
  ],
  laundromat: [
    {
      stills: ["laundry-keying"],
      ko: ["인물 소스와 부위별 키잉", "Higgsfield에서 인물 소스를 수정·영상화하고 업스케일했습니다. Nuke에서는 얼굴, 머리카락, 옷과 신발에 맞춰 Keylight와 로토를 조합하고, 소스 상태가 달라지는 구간마다 키를 다르게 적용했습니다.", "키잉한 인물을 세탁소에 합성한 컷"],
      ja: ["人物素材と部位ごとのキーイング", "Higgsfieldで人物素材を調整し、動画化とアップスケールを行いました。Nukeでは顔、髪、衣装、靴に合わせてKeylightとロトを組み合わせ、素材の状態が変わる区間ごとにキーを調整しました。", "キーイングした人物をランドリーに合成したカット"],
      en: ["Performer footage and keying by region", "I modified, animated, and upscaled the performer footage in Higgsfield. In Nuke, I combined Keylight and roto for the face, hair, clothing, and shoes, adjusting the keys as the source changed across the shot.", "The keyed performer composited into the laundromat"],
    },
    {
      stills: ["laundry-placement"],
      ko: ["3D 공간에 인물 배치", "Despill로 인물에 남은 배경색을 줄였습니다. 인물을 세탁소 렌더에 맞춰 Card에 배치하고, Maya에서 가져온 FBX 카메라로 렌더해 인물과 공간의 움직임을 맞췄습니다.", "카메라 움직임에 맞춰 인물을 배치한 점등 컷"],
      ja: ["3D空間への人物配置", "Despillで人物に残った背景色を抑えました。人物をCardに載せてランドリーのレンダーに配置し、Mayaから読み込んだFBXカメラでレンダリングして動きを合わせました。", "カメラの動きに合わせて人物を配置した点灯カット"],
      en: ["Placing the performer in 3D space", "I removed color spill, placed the performer on a Card in the laundromat, and rendered it with the FBX camera from Maya to match the motion of the environment.", "Performer positioned in the lit laundromat"],
    },
    {
      stills: ["laundry-on", "laundry-off"],
      ko: ["정전 전후 조명", "공간의 밝기와 색온도, 세탁기에 남는 빛을 조절했습니다. 인물은 로토로 보정 구역을 나눠 밝은 버전과 어두운 버전을 만들고, 소등 장면에는 WHIK Studio의 Light Paint로 인물에 남는 빛을 더했습니다.", "점등 컷과 정전 직후의 소등 컷"],
      ja: ["停電前後の照明", "空間の明るさと色温度、洗濯機に残る光を調整しました。人物はロトで部位を分けて点灯時と消灯時のバージョンを作り、消灯後の人物に残る光をWHIK StudioのLight Paintで描き足しました。", "点灯時と停電直後のカット"],
      en: ["Lighting before and after the outage", "I adjusted the room’s brightness and color temperature, along with the light remaining on the machines. I used roto to light the performer by region for both states and used Light Paint in WHIK Studio to add the highlights that remained after the lights went out.", "The lit room and the moment after the power cut"],
    },
    {
      stills: ["laundry-shadow"],
      ko: ["접지 그림자", "인물의 위치에 맞춰 바닥 그림자를 만들고, 주변 색온도와 하이라이트를 조정해 발과 공간이 자연스럽게 연결되도록 정리했습니다.", "세탁기에 남은 빛과 인물 라이팅을 맞춘 소등 컷"],
      ja: ["足元の接地影", "人物の位置に合わせて床に影を作り、周囲の色温度とハイライトを調整して、足元が空間になじむように仕上げました。", "洗濯機に残る光と人物ライティングを合わせた消灯カット"],
      en: ["Contact shadows", "I added a floor shadow at the performer’s feet and matched the surrounding color temperature and highlights to ground them in the scene.", "The blackout shot with residual light matched to the performer"],
    },
  ],
  cleanup: [
    {
      stills: ["removing-wall"],
      ko: ["벽 트래킹과 패치", "Nuke에서 벽의 움직임을 두 구간으로 나눠 평면 트래킹했습니다. Photoshop의 생성형 AI로 만든 벽 패치의 색과 경계 흐림을 Nuke에서 맞추고, CornerPin으로 원본 움직임에 연결했습니다.", "게시판을 다시 합성하기 전의 벽 클린업"],
      ja: ["壁面のトラッキングとパッチ", "Nukeで壁の動きを2区間に分けて平面トラッキングしました。Photoshopの生成AIで作った壁パッチの色とエッジをNukeで合わせ、CornerPinで元の動きに追従させました。", "掲示板を戻す前の壁面クリーンアップ"],
      en: ["Wall tracking and patching", "I tracked the wall in two sections in Nuke. I created the cleanup patch with Photoshop’s generative AI, matched its color and edge softness in Nuke, and used CornerPin to attach it to the original movement.", "Wall cleanup before the original board was restored"],
    },
    {
      stills: ["removing-board", "removing-finish"],
      ko: ["게시판 복원과 포스터 교체", "벽 패치 위에 원본에서 분리한 게시판을 다시 합성했습니다. 새 포스터는 게시판의 원근과 움직임에 맞추고, 주변과 같은 밝기와 심도로 조정했습니다.", "원래 게시판을 복원한 상태와 포스터를 교체한 결과"],
      ja: ["掲示板の復元とポスターの差し替え", "元の映像から分離した掲示板を壁パッチの上に戻しました。新しいポスターは掲示板のパースと動きに合わせ、周囲の明るさと被写界深度になじませました。", "元の掲示板を戻した段階とポスターを差し替えた結果"],
      en: ["Board restoration and poster replacement", "I composited the original noticeboard back over the wall patch. I matched the new poster to the board’s perspective and movement, then adjusted its brightness and focus to fit the shot.", "Restored original board and the replacement poster"],
    },
    {
      stills: ["removing-finish"],
      ko: ["가림과 그림자 복원", "손, 팔, 몸과 종이를 로토해 게시판 앞에 다시 합성했습니다. 원본에서 루마 키로 벽과 종이의 그림자를 분리하고, 벽 그림자 매트는 TemporalMedian으로 프레임 간 변화를 정리했습니다.", "손과 종이가 게시판을 가리는 최종 합성 프레임"],
      ja: ["前後関係と影の復元", "手、腕、身体、紙をロトで抜き、掲示板の前に戻しました。元の映像からルミナンスキーで壁と紙の影を抽出し、壁の影はTemporalMedianでフレーム間のばらつきを抑えました。", "手と紙が掲示板を覆う最終合成のフレーム"],
      en: ["Occlusion and shadow recovery", "I rotoscoped the hands, arms, body, and paper back in front of the board. I extracted the wall and paper shadows with luma keys and used TemporalMedian to stabilize the wall-shadow matte across frames.", "Final composite with the hand and paper in front of the board"],
    },
  ],
  "de-aging": [
    {
      stills: ["de-aging-face"],
      ko: ["얼굴과 목 매트", "WHIK Studio의 Face Map으로 만든 디에이징 플레이트에서 필요한 부분만 패치로 분리했습니다. 로토와 채널 매트로 얼굴과 목의 보정 범위를 정했습니다. Dilate와 EdgeBlur로 매트 경계를 다듬어 원본에 섞었습니다.", "얼굴과 목의 보정 결과가 함께 보이는 프레임"],
      ja: ["顔と首のマット", "WHIK StudioのFace Mapで作成したプレートから必要な部分だけをパッチとして切り出し、ロトとチャンネルマットで顔と首の補正範囲を決めました。DilateとEdgeBlurで境界を整えて元の映像になじませました。", "顔と首の補正結果が同時に見えるフレーム"],
      en: ["Face and neck mattes", "I isolated patches from the de-aged plate I made with Face Map in WHIK Studio. In Nuke I defined the treatment areas with roto and channel mattes. I refined the edges with Dilate and EdgeBlur before blending them into the plate.", "A frame showing the treatment on both the face and neck"],
    },
    {
      stills: ["de-aging-neck"],
      ko: ["목 주름과 옷깃 경계", "목의 잔주름과 패치 경계를 RotoPaint와 마스크로 조정했습니다. 경계가 비거나 튀는 곳에는 인물 움직임에 맞춘 패치를 더했습니다.", "목의 잔주름과 옷깃 경계 확대"],
      ja: ["首のしわと襟の境界", "首の細かいしわとパッチの境界をRotoPaintとマスクで調整しました。境界に隙間やずれが出る箇所には、人物の動きに合わせたパッチを加えました。", "首の細かいしわと襟の境界の拡大"],
      en: ["Neck wrinkles and collar edges", "I treated fine neck wrinkles and patch edges with RotoPaint and masks. Where edges gapped or jumped, I added patches matched to the performer’s motion.", "Close-up of the neck and collar boundary"],
    },
    {
      stills: ["de-aging-tone"],
      ko: ["피부 톤과 얼굴 주름", "미간, 눈밑, 볼, 입가를 별도 마스크로 나눠 Grade와 ColorCorrect로 조정했습니다. Keymix로 얼굴 매트의 경계를 다듬었습니다.", "미간, 눈밑, 입가가 보이는 얼굴 확대"],
      ja: ["肌のトーンと顔のしわ", "眉間、目の下、頬、口元を別々のマスクに分け、GradeとColorCorrectで調整しました。顔のマットの境界はKeymixで整えました。", "眉間、目の下、口元が見える顔の拡大"],
      en: ["Skin tone and facial wrinkles", "I isolated the brow, under-eyes, cheeks, and mouth in separate masks for Grade and ColorCorrect adjustments. Keymix refined the edges of the facial matte.", "Close-up of the brow, under-eyes, and mouth"],
    },
    {
      stills: ["de-aging-shape"],
      ko: ["얼굴 윤곽 마무리", "GridWarp로 얼굴 윤곽을 조정하고, 이마의 잔주름은 두 구역으로 나눠 패치했습니다. 원래 표정과 빛의 방향이 유지되도록 최종 컷을 확인했습니다.", "얼굴 윤곽과 표정을 확인한 최종 합성"],
      ja: ["輪郭の仕上げ", "GridWarpで顔の輪郭を調整し、額の細かいしわは2箇所に分けてパッチしました。元の表情と光の方向が保たれているか最終カットで確認しました。", "顔の輪郭と表情を確認した最終合成"],
      en: ["Contour finish", "I adjusted the facial contours with GridWarp and treated fine forehead wrinkles in two separate patches. In the final shot, I checked that the original expression and lighting direction still read clearly.", "Final composite showing the facial contours and expression"],
    },
  ],
  roto: [
    {
      stills: ["roto-splines"],
      ko: ["부위별 스플라인", "얼굴과 목, 팔과 손, 의상의 움직임이 달라 부위별로 스플라인을 만들었습니다. 각 매트의 경계 폭과 흐림을 맞춘 뒤 알파를 합쳤습니다.", "인물의 움직임을 따라 분리한 스플라인"],
      ja: ["部位ごとのスプライン", "顔と首、腕と手、衣装は動き方が異なるため、部位ごとにスプラインを作りました。各マットのエッジ幅とぼけを調整してからアルファを統合しました。", "人物の動きに合わせて分けたスプライン"],
      en: ["Splines by body region", "I built separate splines for the face and neck, arms and hands, and clothing to follow their different movements. I matched edge widths and softness before combining the mattes.", "Separate splines following the performer’s movement"],
    },
    {
      stills: ["roto-hair"],
      ko: ["잔머리의 하드·소프트 매트", "머리카락은 로토 범위 안에서 루마 키와 레드 채널 키를 사용해 덩어리와 가는 경계를 나눠 정리했습니다. 쇼트 끝부분은 키를 따로 조정해 경계가 갑자기 끊기지 않도록 했습니다.", "옆머리와 잔머리 영역의 로토 확대"],
      ja: ["髪のハード・ソフトマット", "ロトで囲った髪にルミナンスキーと赤チャンネルのキーを使い、髪の本体と細いエッジを分けて整えました。ショットの終盤はキーを別途調整し、エッジが途切れないようにしました。", "横髪と細い毛のロトの拡大"],
      en: ["Hard and soft hair mattes", "Inside the hair roto, I used luma and red-channel keys to separate the solid hair from fine edges. I adjusted the key near the end of the shot to keep the edges from dropping out.", "Close-up of the roto around the hair and fine strands"],
    },
    {
      stills: ["roto-finish"],
      ko: ["배경 교체와 마무리", "배경에 MatchMove를 적용해 원본의 움직임에 맞췄습니다. 인물 밝기와 기둥 안팎의 색·흐림을 맞춘 뒤 원본 영상을 참조해 그레인을 더했습니다.", "인물과 새 배경을 합친 최종 프레임"],
      ja: ["背景の差し替えと仕上げ", "背景にMatchMoveを適用し、元のカメラの動きに合わせました。人物の明るさ、柱の内外の色とぼけを合わせ、元の映像を参照してグレインを加えました。", "人物を新しい背景に合成した最終フレーム"],
      en: ["Background replacement and finish", "I match-moved the new background to the plate, matched the performer’s brightness and the color and softness around the column, and added grain using the original shot as reference.", "Final frame with the performer in the replacement background"],
    },
  ],
};
