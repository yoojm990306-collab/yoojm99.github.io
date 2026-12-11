export const projects = {
  hangar: {
    title: "3D Matte Painting",
    category: "Compositing",
    period: "2026.04.15 ~ 2026.10.02",
    tools: ["Maya", "Substance Painter", "V-Ray", "Nuke", "Higgsfield"],
    videoVersion: "full-breakdown",
    comparison: false,
    summary: "3D로 제작한 격납고에 인물과 유리 반사를 합성해 하나의 장면으로 완성했습니다.",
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
    tools: ["Maya", "Substance Painter", "V-Ray", "Nuke", "Higgsfield"],
    videoVersion: "full-breakdown",
    comparison: false,
    summary: "3D 세탁소 공간에 인물을 합성하고 조명을 조절해 정전된 순간의 분위기를 만들었습니다.",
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
    tools: ["Nuke", "WHIK", "Photoshop"],
    reelStart: 34.743,
    summary: "벽의 손상된 부분을 복원하고 게시판과 포스터를 교체해 자연스럽게 연결했습니다.",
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
    tools: ["Nuke", "WHIK"],
    reelStart: 48.131,
    summary: "얼굴과 목의 주름, 피부 톤과 윤곽을 보정해 de-aging 작업을 하였습니다.",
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
    summary: "인물과 주변 요소의 윤곽을 프레임마다 분리해 합성에 필요한 매트를 제작했습니다.",
    steps: [
      "얼굴과 손, 의상의 움직임을 따라 로토 스플라인을 조정했습니다.",
      "스플라인을 원본 영상 위에 겹쳐 인물의 외곽을 따라가는지 확인했습니다.",
      "분리한 인물을 교체한 배경 위에 합성했습니다."
    ]
  }
};
