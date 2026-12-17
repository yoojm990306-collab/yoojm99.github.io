// Entries follow the shot, not the numbering of the production log.
// Each entry is a short heading, a visible problem, an attempt and the final choice.
export const notesLabels = {
  ko: ["문제 해결 과정", "문제", "시도", "해결", "다른 Nuke 작품"],
  ja: ["課題と解決策", "課題", "試行", "対応", "他のNuke作品"],
  en: ["Problem solving", "Challenge", "Approach", "Solution", "Other Nuke projects"]
};

export const compositingNotes = {
  // Only the tool uses this legacy template. Shot pages use their own breakdowns.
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
