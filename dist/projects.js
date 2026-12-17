const compositingVideoVersion = "notext-v008-full";

export const projects = {
  hangar: {
    title: "3D Matte Painting",
    category: "Compositing",
    period: "2026.04.15 ~ 2026.10.02",
    tools: ["Maya", "Substance Painter", "V-Ray", "Nuke", "Higgsfield"],
    videoVersion: compositingVideoVersion,
    comparison: false,
    summary: "3D 격납고에 연구원과 관찰창 반사를 합성했습니다.",
    steps: [
      "렌더 이미지를 지오메트리에 프로젝션하고 카메라 움직임을 적용했습니다.",
      "Diffuse, Specular, Reflection 패스를 나눠 요소별 밝기와 색을 조정했습니다.",
      "키잉한 연구원을 배치한 뒤 안개, 관찰창 반사, 그레인을 더했습니다."
    ]
  },
  laundromat: {
    title: "3D Matte Painting 2",
    category: "Compositing",
    period: "2026.11.23 ~ 2026.12.09",
    tools: ["Maya", "Substance Painter", "V-Ray", "Nuke", "Higgsfield", "WHIK Studio"],
    videoVersion: compositingVideoVersion,
    comparison: false,
    summary: "3D 세탁소에 인물을 합성하고 정전 순간의 조명을 연출했습니다.",
    steps: [
      "렌더 패스를 합성해 세탁소 배경과 세탁기의 금속 질감을 만들었습니다.",
      "인물을 키잉하고 색과 빛을 주변 공간에 맞췄습니다.",
      "Day for Night로 소등을 연출하고 세탁기의 반사와 인물에 남는 빛을 합성했습니다."
    ]
  },
  cleanup: {
    title: "Removing",
    category: "Compositing",
    period: "2026.10.12 ~ 2026.10.23",
    tools: ["Nuke", "Photoshop"],
    reelStart: 34.743,
    videoVersion: compositingVideoVersion,
    summary: "벽을 복원하고 원래 게시판을 다시 합성한 뒤 포스터를 교체했습니다.",
    steps: [
      "게시판과 벽을 트래킹해 복원한 벽과 게시판을 카메라 움직임에 맞췄습니다.",
      "새 포스터를 합성하고 클린업 영역에 겹치는 인물과 종이를 로토로 복원했습니다.",
      "원본에서 분리한 인물 그림자를 벽과 게시판 위에 다시 합성했습니다."
    ]
  },
  "de-aging": {
    title: "De-aging",
    category: "Compositing",
    period: "2026.11.04 ~ 2026.11.12",
    tools: ["Nuke", "WHIK Studio"],
    reelStart: 48.131,
    videoVersion: compositingVideoVersion,
    summary: "얼굴과 목의 주름, 피부 톤과 윤곽을 보정했습니다.",
    steps: [
      "목의 피부와 얼굴의 피부 톤을 보정했습니다.",
      "얼굴 주름을 완화하고 피부의 디테일을 정리했습니다.",
      "얼굴 윤곽을 보정하고 각 작업 단계의 결과를 비교했습니다."
    ]
  },
  roto: {
    title: "Rotoscoping",
    category: "Compositing",
    period: "2026.06.25 ~ 2026.07.24",
    tools: ["Nuke"],
    reelStart: 64.648,
    videoVersion: compositingVideoVersion,
    summary: "인물의 윤곽과 잔머리를 분리해 새 배경에 합성했습니다.",
    steps: [
      "얼굴과 손, 의상의 움직임을 따라 로토 스플라인을 조정했습니다.",
      "스플라인을 원본 영상 위에 겹쳐 인물의 외곽을 따라가는지 확인했습니다.",
      "분리한 인물을 교체한 배경 위에 합성했습니다."
    ]
  },
  "selective-precomp": {
    title: "Selective Precomp",
    category: "Custom Tool",
    tools: ["Nuke", "Python"],
    comparison: false,
    overviewImage: "./assets/reel-2026-v02/selective-precomp-thumb.png",
    demoVideos: {
      ko: "selective-precomp.mp4",
      en: "selective-precomp-en.mp4",
      ja: "selective-precomp-ja.mp4"
    },
    summary: "기본 Precomp에서 불필요한 Input 노드가 늘어나는 문제를 해결하기 위해, 지정한 노드와 포트에만 Input을 만드는 도구를 Nuke Python API로 제작했습니다.",
    features: [
      "지정한 노드와 포트에만 Input 생성",
      "내부 연결과 노드 배치 유지",
      "누락된 외부 연결과 중복 포트 검사",
      "활성 출력 선택과 EXR 렌더 설정"
    ],
    caseStudy: {
      background: {
        title: "제작 배경",
        description: "Nuke에서 여러 노드를 Precomp로 묶으면 비어 있는 포트에도 Input 노드가 생겨, 메인 노드 그래프에 사용하지 않는 입력까지 노출됩니다. 실제로 외부에서 연결할 포트만 직접 지정할 수 있도록 설계했습니다.",
        caption: "테스트에 사용한 격납고 합성. Roto와 Keylight로 인물을 분리한 뒤 Transform과 Merge로 격납고 배경에 합성했습니다."
      },
      inputs: {
        title: "입력 노드와 포트 지정",
        description: "프리컴프로 묶을 노드 범위를 먼저 고정합니다. 캡처한 범위 안에서 노드와 포트 번호, 입력 이름을 등록하면 해당 위치에만 Input 노드가 생성됩니다. 동일한 포트를 두 번 등록하거나 내부 연결을 덮어쓰는 경우는 생성 전에 검사합니다.",
        caption: "테스트 장면에서 Keylight2의 포트 1을 외부 입력으로 등록한 화면."
      },
      layout: {
        title: "연결과 노드 배치 유지",
        description: "선택한 노드를 임시 그룹에 복제하고 내부 연결과 좌표를 복원합니다. 필요한 외부 연결이 목록에 빠졌으면 사용자에게 알리고 생성을 중단합니다. 내보낸 .nk를 다시 불러온 뒤 Input 개수와 배치가 의도한 값과 일치하는지 확인합니다.",
        caption: "생성된 .nk. 지정한 Input이 추가되고 기존 키잉 트리의 배치는 유지됩니다."
      },
      output: {
        title: "출력과 EXR 렌더",
        description: "출력으로 등록한 노드마다 EXR Write를 만들고, 활성 출력을 메인 스크립트의 Precomp에서 선택할 수 있게 했습니다. 활성 출력 뒤의 연결을 Precomp로 이어주고, 렌더 후에는 Precomp에서 캐시된 EXR 결과를 읽습니다.",
        caption: "프리컴프에서 읽은 렌더 결과가 Transform과 최종 Merge로 이어지는 메인 노드 그래프."
      }
    },
    steps: [
      "노드 그래프에서 프리컴프에 포함할 노드를 선택하고 도구를 실행합니다.",
      "Add selected Input으로 연결할 노드와 포트를 지정하고, Add selected Output으로 출력 노드를 등록합니다.",
      "스크립트와 EXR 저장 경로, 원본 노드 처리 방식을 정한 뒤 Create Precomp를 실행합니다.",
      "Precomp에서 활성 출력을 렌더한 뒤 Read file을 켜고 최종 합성에 반영된 결과를 확인합니다."
    ]
  }
};
