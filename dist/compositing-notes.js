// Entries follow the shot, not the numbering of the production log.
// Each entry is a short heading, a visible problem, an attempt and the final choice.
export const notesLabels = {
  ko: ["문제 해결 과정", "문제", "시도", "해결", "다른 Nuke 작품"],
  ja: ["課題と解決策", "課題", "試行", "対応", "他のNuke作品"],
  en: ["Problem solving", "Challenge", "Approach", "Solution", "Other Nuke projects"]
};

export const compositingNotes = {
  hangar: [
    {
      ko: [
        "카메라 이동 중 드러난 배경 끝",
        "격납고를 매 프레임 렌더하기에는 시간이 오래 걸렸습니다. 한 장의 렌더를 FBX에 투영하자 카메라가 움직일 때 관찰창 너머로 배경 이미지의 끝이 보였습니다.",
        "격납고와 로봇, 관찰실을 나눠 투영한 뒤 카메라가 이동하는 동안 어느 지점에서 배경이 부족해지는지 확인했습니다.",
        "투영한 장면을 먼저 렌더하고 Nuke의 Transform으로 화면을 조금 확대했습니다. 배경 끝은 프레임 밖으로 보내고 마지막까지 전경의 연구원들이 보이도록 구도를 맞췄습니다."
      ],
      ja: [
        "カメラ移動で見えてしまう背景の端",
        "格納庫を全フレームレンダリングすると時間がかかるため、静止画をFBXに投影しました。すると、カメラの移動に伴い、観察窓の奥に背景画像の端が見えてしまいました。",
        "格納庫、ロボット、手前の観察室を分けて投影し、カメラの動きに沿って背景が足りなくなる箇所を確認しました。",
        "投影したシーンをプリレンダーし、NukeのTransformで画面を少し拡大しました。背景の端を画角の外に出し、最後まで手前の研究員たちが画面に収まるよう調整しました。"
      ],
      en: [
        "Keeping the projection in frame",
        "Rendering the hangar on every frame was costly. When I projected a still onto the FBX geometry, the camera move revealed the edge of the image through the observation window.",
        "I projected the hangar, robot and observation room separately, then scrubbed through the move to find where coverage ran out.",
        "I pre-rendered the projection and scaled it up slightly with Transform in Nuke. I kept the edge outside the frame while holding the researchers in view through the last frame."
      ]
    },
    {
      ko: [
        "유리 너머의 로봇과 연구원 반사",
        "관찰창에 연구실이 선명하게 비칠수록 유리 너머 로봇의 디테일이 묻혔습니다.",
        "유리가 있는 렌더와 없는 렌더를 비교하고, 유리가 없는 렌더에서 Cryptomatte로 창틀과 전면 벽을 분리해 보정 범위를 정했습니다.",
        "연구실과 연구원의 반사를 별도 레이어로 나눠 농도를 조절했습니다. 창 왼쪽 위로 번지는 빛을 가리고 유리 가장자리를 다듬어 로봇의 윤곽을 살렸습니다."
      ],
      ja: [
        "窓の映り込みとロボットの見え方",
        "観察窓に室内の様子を強く映すと、ガラス越しに見えるロボットの細部が埋もれてしまいました。",
        "ガラスの有無でレンダーを比較し、ガラスなしのレンダーからCryptomatteで窓枠と手前の壁を切り出し、補正する範囲を決めました。",
        "室内と研究員の映り込みを別々のレイヤーで調整しました。窓の左上に漏れる光をマスクで抑え、ガラスの縁を整えてロボットの輪郭を残しました。"
      ],
      en: [
        "Balancing reflections on the glass",
        "The more clearly the room reflected in the glass, the harder it was to see detail on the robot behind it.",
        "I compared renders with and without glass, then used Cryptomatte on the render without glass to isolate the frame and foreground wall for grading.",
        "I adjusted the room and the researchers’ reflections on separate layers. I masked the light spilling into the upper-left corner and refined the window edge to keep the robot’s silhouette clear."
      ]
    }
  ],
  laundromat: [
    {
      ko: [
        "인물과 카메라의 움직임 맞추기",
        "세탁소에 인물을 배치하려고 플레이트를 트래킹했지만, Nuke에서 카메라의 초기 움직임을 계산하지 못했습니다.",
        "세탁소를 제작한 Maya 씬에서 카메라 움직임을 포함한 배경을 렌더하고, 인물을 어느 깊이에 놓아야 바닥에 서 있는 것처럼 보이는지 확인했습니다.",
        "Maya 카메라를 FBX로 가져와 키잉한 인물을 3D Card에 배치했습니다. 같은 카메라로 인물을 렌더하고 발밑에 접지 그림자를 더했습니다."
      ],
      ja: [
        "人物とカメラの動きを合わせる",
        "コインランドリーに人物を配置するためにプレートをトラッキングしましたが、Nukeでカメラの初期モーションを算出できませんでした。",
        "背景を制作したMayaのシーンでカメラの動きを含めてレンダリングし、人物の足が床に接する奥行きを探りました。",
        "MayaのカメラをFBXで読み込み、キーイングした人物を3D空間のCardに配置しました。同じカメラで人物をレンダリングし、足元に接地影を加えました。"
      ],
      en: [
        "Matching the camera move",
        "I tried tracking the plate to position the woman in the laundromat, but Nuke could not initialise the camera motion.",
        "I rendered the moving background from the original Maya scene and tested different depths for the woman, using her feet against the floor as a reference.",
        "I imported the Maya camera via FBX, placed the keyed woman on a Card in 3D and rendered her through the same camera. A contact shadow anchored her feet to the floor."
      ]
    },
    {
      ko: [
        "정전 뒤에도 보이는 얼굴의 입체감",
        "불이 꺼지는 순간에 실내와 인물을 함께 어둡게 하면 얼굴의 굴곡과 시선이 잘 보이지 않았습니다.",
        "조명이 켜진 장면과 꺼진 장면을 따로 만들고, 어두운 쪽에서 세탁기에 남는 빛을 기준으로 인물의 밝기를 비교했습니다.",
        "Nuke에서 얼굴과 옷을 로토로 나눠 밝기를 조정했습니다. 소등 장면에는 WHIK Studio의 Light Paint로 남는 빛을 그려 넣고, 전등이 깜빡이는 타이밍에 맞춰 두 장면을 연결했습니다."
      ],
      ja: [
        "停電後も表情が読み取れる光",
        "停電の瞬間に室内と人物を一緒に暗くすると、顔の立体感や視線が読み取りにくくなりました。",
        "点灯時と消灯時の画を別々に作り、暗い画では洗濯機に残る光を基準に人物の明るさを見比べました。",
        "Nukeで顔と衣服をロトで分け、明るさを調整しました。消灯後の画にWHIK StudioのLight Paintで残る光を描き足し、照明のちらつきに合わせて二つの画をつなぎました。"
      ],
      en: [
        "Keeping her expression readable in the dark",
        "Darkening the room and the woman together made it difficult to see the contours of her face or follow her gaze as the lights went out.",
        "I built separate lights-on and lights-off versions. In the darker version I used the reflections left on the washers as a reference for her exposure.",
        "I adjusted the face and clothing separately with roto masks in Nuke. I painted the remaining light into the darker version with Light Paint in WHIK Studio and timed the transition to the flicker of the fixtures."
      ]
    }
  ],
  cleanup: [
    {
      ko: [
        "화면 아래에서 흔들리는 벽 패치",
        "깨끗한 벽 이미지를 붙이자 트래킹한 지점에서 멀어질수록 패치가 원본과 어긋났습니다. 게시판 아래쪽에서 특히 흔들림이 컸습니다.",
        "카메라 트래킹 후 ModelBuilder로 벽을 재구성해 봤지만 평면의 위치를 맞추기 어려웠습니다. 네 개의 트래킹 포인트를 손으로 수정해도 흔들림이 남았습니다.",
        "벽 전체를 기준으로 80프레임 전후를 나눠 PlanarTracker로 추적했습니다. 두 결과를 Dissolve로 이어 Photoshop에서 만든 클린 플레이트에 적용했습니다."
      ],
      ja: [
        "掲示板の下で揺れる壁のパッチ",
        "壁のクリーンプレートを重ねると、追跡した位置から離れるほど元の壁とのずれが大きくなり、特に掲示板の下で揺れが目立ちました。",
        "カメラトラッキング後にModelBuilderで壁を再現しましたが、平面の位置が合いませんでした。4点トラッキングを手作業で修正しても揺れが残りました。",
        "80フレーム目を境に区間を分け、壁全体を基準にPlanarTrackerで追跡しました。二つの結果をDissolveでつなぎ、Photoshopで作ったクリーンプレートに適用しました。"
      ],
      en: [
        "A drifting wall patch",
        "The farther the wall patch extended from the tracked area, the more it drifted. The jitter was most visible below the noticeboard.",
        "After tracking the camera, I tried rebuilding the wall in ModelBuilder but struggled to align the plane. Correcting a four-point track by hand still left a wobble.",
        "I tracked the full wall with PlanarTracker in two sections, splitting the shot at frame 80. I blended the tracks with a Dissolve and applied the motion to the clean plate I made in Photoshop."
      ]
    },
    {
      ko: [
        "게시판 위에서 미끄러지는 포스터",
        "게시판을 복원한 뒤 새 포스터의 모서리가 카메라 움직임에 따라 나무 프레임에서 조금씩 벗어났습니다.",
        "포스터의 네 모서리를 게시판 원근에 맞춘 뒤 영상을 재생하며 위치가 어긋나는 구간을 찾았습니다.",
        "20프레임씩 짧게 나눠 다시 트래킹하고 CornerPin으로 포스터를 맞춰 미끄러짐을 줄였습니다. 인물의 손과 종이는 로토로 분리해 포스터 앞에 다시 합성했습니다."
      ],
      ja: [
        "掲示板の上で滑るポスター",
        "元の掲示板を戻して新しいポスターを貼ると、カメラの動きに合わせてポスターの角が木枠から徐々にずれていきました。",
        "ポスターの四隅を掲示板のパースに合わせ、再生しながらずれが生じる区間を探しました。",
        "20フレームずつ追跡し直し、CornerPinでポスターを合わせて滑りを抑えました。手と紙をロトで切り出し、ポスターの手前に重ね直しました。"
      ],
      en: [
        "Posters slipping across the board",
        "After I restored the original board, the corners of the new posters gradually slipped against its wooden frame as the camera moved.",
        "I matched the four corners to the board’s perspective and played the shot back to pinpoint the sections that drifted.",
        "I retracked the board in 20-frame sections and used CornerPin to reduce the slip. I then rotoscoped the hand and paper back over the posters."
      ]
    }
  ],
  "de-aging": [
    {
      ko: [
        "표정을 살리면서 주름 줄이기",
        "디에이징한 얼굴의 일부가 원본 표정과 맞지 않고, 프레임에 따라 피부 밝기가 달라졌습니다.",
        "WHIK Studio의 Face Map으로 디에이징 플레이트를 만들고 원본과 겹쳐 보며 미간, 눈 밑, 볼, 입가에서 사용할 부분을 골랐습니다.",
        "필요한 부분만 작은 패치로 나눠 원본에 붙였습니다. 각 패치의 경계와 피부 톤을 따로 조정해 눈과 입 주변의 표정 변화를 유지했습니다."
      ],
      ja: [
        "表情を残しながらシワを抑える",
        "若返らせた顔の一部が元の表情と合わず、フレームによって肌の明るさも変わりました。",
        "WHIK StudioのFace Mapでディエイジング用のプレートを作り、元の映像と重ねて眉間、目の下、頬、口元から使える部分を選びました。",
        "必要な部分だけを小さなパッチに分けて元の映像に重ねました。境界と肌の色をパッチごとに調整し、目元や口元の表情の変化を残しました。"
      ],
      en: [
        "Softening wrinkles without losing expression",
        "Parts of the younger face did not follow the original expression, and skin brightness varied from frame to frame.",
        "I used Face Map in WHIK Studio to make a de-aged plate. I overlaid it on the source to choose usable areas between the brows, under the eyes, across the cheeks and around the mouth.",
        "I applied only those areas as small patches over the original. Adjusting the edges and skin tone of each patch separately preserved the movement around the eyes and mouth."
      ]
    },
    {
      ko: [
        "옷깃을 따라 움직이는 목의 경계",
        "목 아래쪽의 밝기가 깜빡이고, 인물이 움직일 때 옷깃과 피부가 만나는 곳에서 보정한 경계가 드러났습니다.",
        "얼굴과 목의 매트를 나누고 원본과 보정본을 번갈아 보면서 목 아래쪽의 밝기와 패치가 비는 지점을 확인했습니다.",
        "RotoPaint로 잔주름을 다듬고 옷깃 근처는 움직임에 맞춘 패치로 보완했습니다. 마스크 경계를 조절해 원래 피부와 이어지도록 했습니다."
      ],
      ja: [
        "襟元に沿って動く首の境界",
        "首の下部で明るさがちらつき、人物が動くと襟と肌の境目に補正の跡が見えました。",
        "顔と首のマットを分け、元の映像と補正後の映像を切り替えながら、首元の明るさとパッチに隙間ができる箇所を確認しました。",
        "RotoPaintで細かなシワを整え、襟元には動きに合わせたパッチを重ねました。マスクの境界を調整して周囲の肌になじませました。"
      ],
      en: [
        "Following the moving collar",
        "The lower neck flickered in brightness, and movement exposed the edge of the retouch where the skin met the collar.",
        "I separated the face and neck mattes and compared the source with the retouch to check the brightness near the collar and find gaps in the patch.",
        "I softened fine lines with RotoPaint and added moving patches near the collar. I refined the mask edges to blend each patch into the surrounding skin."
      ]
    }
  ],
  roto: [
    {
      ko: [
        "배경 밝기에 따라 깜빡이는 잔머리",
        "인물 뒤로 밝고 어두운 배경이 번갈아 지나가면서 뒷머리의 가는 가닥이 프레임마다 나타났다 사라졌습니다.",
        "레드 채널과 밝기 차이로 잔머리를 분리하고 MODNet으로도 매트를 만들어 봤습니다. 배경과 머리카락의 명도가 비슷해지는 구간에서 깜빡임이 남았습니다.",
        "새 배경과 원본의 명도가 비슷한 곳에서는 잔머리 주변의 원본 픽셀까지 로토로 잘라 붙였습니다. 가닥 사이를 그대로 살려 프레임마다 매트가 달라지는 현상을 줄였습니다."
      ],
      ja: [
        "背景の明るさでちらつく後れ毛",
        "人物の後ろを明暗の異なる背景が通過するたびに、後頭部の細い毛がフレームごとに見え隠れしました。",
        "赤チャンネルと輝度の差を使って髪を抜き、MODNetでもマットを試しました。髪と背景の明るさが近づく区間ではちらつきが残りました。",
        "元の背景と新しい背景の明るさが近い箇所では、後れ毛の周囲も含めて元の映像をロトで切り出しました。毛と毛の間の画素を残し、ちらつきを抑えました。"
      ],
      en: [
        "Fine hair flickering against the background",
        "As light and dark areas passed behind the performer, fine strands at the back of her head appeared and disappeared between frames.",
        "I tested red-channel and luminance keys as well as a MODNet matte. The flicker persisted where the hair and background were close in value.",
        "Where the two backgrounds were similar in brightness, I rotoscoped a small section of the original plate around the flyaways. Keeping the pixels between strands reduced the flicker."
      ]
    },
    {
      ko: [
        "기둥 가장자리에 남는 흰 테두리",
        "앞머리와 배경이 겹치는 구간에서 기둥을 함께 분리했는데, 알파 경계를 흐리자 기둥 주위에 흰 선이 생겼습니다.",
        "Erode와 Blur로 매트 폭을 조정하고 Grade로 가장자리를 어둡게 해 봤지만 흰 테두리가 남았습니다.",
        "기둥을 새 배경과 먼저 합성한 뒤 로토로 가장자리만 지정해 Blur를 적용했습니다. 남은 색은 HueCorrect로 해당 색역의 채도를 낮춰 정리했습니다."
      ],
      ja: [
        "柱の縁に残る白い線",
        "前髪が背景と重なる部分で柱も一緒に切り出しましたが、アルファの境界をぼかすと柱の周りに白い線が出ました。",
        "ErodeとBlurでマットの幅を調整し、Gradeで縁を暗くしてみましたが、白い線が残りました。",
        "柱を新しい背景に合成した後、ロトで縁だけを指定してBlurをかけました。残った色はHueCorrectで該当する色域の彩度を下げて整えました。"
      ],
      en: [
        "A white fringe on the pillar",
        "I kept the original pillar behind the wisps of hair near her forehead. Softening the alpha left a white outline around the pillar.",
        "I adjusted the matte with Erode and Blur, then tried darkening the edge with Grade. The outline remained visible.",
        "I composited the pillar over the new background first, then used a roto mask to blur just the edge. I reduced the remaining colour spill with HueCorrect."
      ]
    }
  ],
  "selective-precomp": [
    {
      ko: [
        "필요한 입력 포트만 남기기",
        "키잉 노드를 Precomp로 묶으면 비어 있던 포트에까지 Input이 생겨 메인 그래프에서 실제로 연결할 입력을 찾기 어려웠습니다.",
        "먼저 묶을 노드 범위를 고정하고, 그 안에서 외부 연결을 받을 노드와 포트 번호를 직접 고를 수 있게 했습니다.",
        "지정한 포트에만 Input을 생성했습니다. 외부 연결을 빠뜨리거나 같은 포트를 두 번 지정하면 생성 전에 알려 주도록 했습니다."
      ],
      ja: [
        "必要な入力ポートだけを残す",
        "キーイング用のノードをPrecompにまとめると、空きポートにもInputが作られ、メインのグラフで必要な入力を見分けにくくなりました。",
        "最初にまとめるノードの範囲を固定し、その中から外部入力を受けるノードとポート番号を選べるようにしました。",
        "指定したポートにだけInputを作成し、外部接続の登録漏れやポートの重複があれば、生成前に通知するようにしました。"
      ],
      en: [
        "Exposing only the inputs I need",
        "When I grouped my keying setup into a Precomp, empty ports gained Input nodes. It was difficult to pick out the connections I actually needed in the main graph.",
        "I captured the node selection first, then let the user pick the exact node and port number for each external connection.",
        "The tool creates Inputs only on the chosen ports. It flags missing external connections and duplicate ports before export."
      ]
    },
    {
      ko: [
        "별도 파일에서 흐트러지는 노드 배치",
        "Precomp로 분리한 파일을 열면 원래 정리해 둔 노드 배치가 흐트러져 작업 순서를 다시 따라가기 어려웠습니다.",
        "분리하기 전에 각 노드의 좌표와 포트 연결, 선택한 Backdrop의 크기를 기록했습니다. 임시 그룹으로 복사한 뒤 이 값을 복원했습니다.",
        "Input과 Write를 추가한 뒤 좌표를 다시 적용했습니다. 내보낸 파일을 다시 불러와 노드 위치와 Backdrop 크기가 원본과 일치하는지 검사하도록 했습니다."
      ],
      ja: [
        "別ファイルで崩れるノード配置",
        "Precompとして切り出したファイルを開くと、整理しておいたノードの配置が崩れ、処理の流れを追いにくくなりました。",
        "切り出す前に各ノードの座標とポートの接続、選択したBackdropのサイズを記録しました。一時グループにコピーした後で、その情報を復元しました。",
        "InputとWriteの追加後に座標を再適用しました。書き出したファイルを読み込み直し、ノードの位置とBackdropのサイズが元と一致するか検証しています。"
      ],
      en: [
        "Preserving the graph in the exported file",
        "When I opened the separate Precomp file, my nodes had shifted out of place. It was hard to follow the flow I had arranged in the original graph.",
        "Before copying the nodes into a temporary group, I recorded their coordinates, port connections and the dimensions of selected Backdrops. I restored that information after the copy.",
        "I reapplied the coordinates after adding Input and Write nodes. The tool reloads the exported file and checks the node positions and Backdrop dimensions against the original."
      ]
    },
    {
      ko: [
        "메인 그래프의 원본 노드 정리",
        "초기 버전에서는 Precomp를 만든 뒤 메인 그래프에 남은 노드를 어떻게 처리할지 선택할 수 없었습니다.",
        "다른 브랜치가 원본 노드를 참조하는 경우를 확인하고, 출력 재연결과 원본 정리를 별도 단계로 나눴습니다.",
        "Original nodes에 Add backdrop, Delete, No change를 추가했습니다. 원본을 다른 브랜치에서 사용 중이면 삭제를 막아 기존 연결을 보호했습니다."
      ],
      ja: [
        "メイン側の元ノードを整理する",
        "初期版ではPrecompの作成後に、メインのグラフに残る元ノードの扱いを選べませんでした。",
        "別の分岐が元ノードを参照する場合を確認し、出力の再接続と元ノードの整理を別の処理に分けました。",
        "Original nodesにAdd backdrop、Delete、No changeの3項目を追加しました。別の分岐で元ノードを使用中の場合は、削除を止めて接続を保護します。"
      ],
      en: [
        "Handling the original nodes",
        "In my first version I could not choose what happened to the original nodes left in the main graph after creating a Precomp.",
        "I checked how other branches referenced the originals and separated downstream reconnection from the cleanup step.",
        "I added three choices under Original nodes — Add backdrop, Delete and No change. The tool blocks deletion if another branch still needs the originals."
      ]
    }
  ]
};
