var JOB_OPTIONS = ["공무원", "공기업", "민간기업", "병원 및 NGO", "기타"];

var INITIAL_MENTORS = [
  {
    mentorId: "M01",
    job: "공무원",
    intro: "(가상) 지방직 일반행정 재직. 전공 수업과 1년간 필기 준비",
    certificates: "컴퓨터활용능력 1급",
    career: "○○시청 2년",
    story: "",
    consent: "Y",
    approval: "승인완료",
    rejectReason: ""
  },
  {
    mentorId: "M02",
    job: "공기업",
    intro: "(가상) 공기업 사무직 재직. NCS와 전공시험, 현장실습 경험",
    certificates: "한국사능력검정 1급",
    career: "○○공사 3년",
    story: "",
    consent: "Y",
    approval: "승인완료",
    rejectReason: ""
  },
  {
    mentorId: "M03",
    job: "민간기업",
    intro: "(가상) 민간기업 인사팀 재직. 인턴 경험",
    certificates: "",
    career: "",
    story: "",
    consent: "Y",
    approval: "승인대기",
    rejectReason: ""
  },
  {
    mentorId: "M04",
    job: "병원 및 NGO",
    intro: "(가상) 국제구호 NGO 사업팀 재직. 해외 봉사 경험",
    certificates: "",
    career: "",
    story: "",
    consent: "N",
    approval: "승인완료",
    rejectReason: ""
  },
  {
    mentorId: "M05",
    job: "공무원",
    intro: "(가상) 국가직 7급 행정직 재직. 2년간 PSAT·전공 준비",
    certificates: "한국사능력검정 1급",
    career: "○○부 3년",
    story: "",
    consent: "Y",
    approval: "승인완료",
    rejectReason: ""
  },
  {
    mentorId: "M06",
    job: "공기업",
    intro: "(가상) 공공기관 행정직 재직. 체험형 인턴 후 정규직 전환",
    certificates: "컴퓨터활용능력 1급",
    career: "○○공단 2년",
    story: "",
    consent: "Y",
    approval: "승인완료",
    rejectReason: ""
  },
  {
    mentorId: "M07",
    job: "민간기업",
    intro: "(가상) 공공정책 컨설팅사 재직. 정책 공모전 경험",
    certificates: "",
    career: "○○컨설팅 2년",
    story: "",
    consent: "Y",
    approval: "승인완료",
    rejectReason: ""
  },
  {
    mentorId: "M08",
    job: "병원 및 NGO",
    intro: "(가상) 대학병원 원무·행정팀 재직. 병원 행정 실습 경험",
    certificates: "병원행정사",
    career: "○○병원 3년",
    story: "",
    consent: "Y",
    approval: "승인완료",
    rejectReason: ""
  },
  {
    mentorId: "M09",
    job: "기타",
    intro: "(가상) 정책연구원 연구보조원 재직. 대학원 진학 후 연구직",
    certificates: "",
    career: "○○연구원 1년",
    story: "",
    consent: "Y",
    approval: "승인완료",
    rejectReason: ""
  },
  {
    mentorId: "M10",
    job: "공무원",
    intro: "(가상) 지방직 사회복지직 재직",
    certificates: "",
    career: "",
    story: "",
    consent: "N",
    approval: "승인완료",
    rejectReason: ""
  },
  {
    mentorId: "M11",
    job: "공기업",
    intro: "(가상) 공기업 사무직 재직",
    certificates: "",
    career: "",
    story: "",
    consent: "Y",
    approval: "반려",
    rejectReason: "(가상) 졸업 여부 확인 서류 미제출"
  }
];

var INITIAL_QUESTIONS = [
  {
    questionId: "Q01",
    authorId: "S01",
    mentorId: "M01",
    question: "(가상) 필기 준비는 몇 학년부터 시작하셨나요?",
    answer: "(가상) 3학년 2학기부터 시작했어요",
    status: "답변완료",
    createdAt: "2026-11-20",
    answeredAt: "2026-11-22",
    studentShare: "Y",
    mentorShare: "Y"
  },
  {
    questionId: "Q02",
    authorId: "S02",
    mentorId: "M02",
    question: "(가상) NCS는 어떤 교재로 공부하셨나요?",
    answer: "(가상) 기출 위주로 매일 1세트씩 풀었어요",
    status: "답변완료",
    createdAt: "2026-11-21",
    answeredAt: "2026-11-23",
    studentShare: "Y",
    mentorShare: "Y"
  },
  {
    questionId: "Q03",
    authorId: "S03",
    mentorId: "M07",
    question: "(가상) 행정학 전공으로 컨설팅 회사에 지원할 수 있나요?",
    answer: "(가상) 공모전 경험이 있으면 충분히 가능해요",
    status: "답변완료",
    createdAt: "2026-11-24",
    answeredAt: "2026-11-26",
    studentShare: "Y",
    mentorShare: "N"
  },
  {
    questionId: "Q04",
    authorId: "S01",
    mentorId: "M05",
    question: "(가상) PSAT는 독학으로도 가능할까요?",
    answer: "",
    status: "답변대기",
    createdAt: "2026-11-25",
    answeredAt: "",
    studentShare: "Y",
    mentorShare: ""
  },
  {
    questionId: "Q05",
    authorId: "S02",
    mentorId: "M08",
    question: "(가상) 병원 행정 실습은 어떻게 신청하나요?",
    answer: "",
    status: "답변대기",
    createdAt: "2026-12-08",
    answeredAt: "",
    studentShare: "Y",
    mentorShare: ""
  },
  {
    questionId: "Q06",
    authorId: "S03",
    mentorId: "M06",
    question: "(가상) 체험형 인턴 경쟁률이 궁금해요",
    answer: "",
    status: "취소",
    createdAt: "2026-12-01",
    answeredAt: "",
    studentShare: "N",
    mentorShare: ""
  },
  {
    questionId: "Q07",
    authorId: "S02",
    mentorId: "M09",
    question: "(가상) 대학원 진학 전에 준비할 것이 있을까요?",
    answer: "(가상) 통계 수업을 들어두면 좋아요",
    status: "답변완료",
    createdAt: "2026-11-28",
    answeredAt: "2026-11-30",
    studentShare: "Y",
    mentorShare: "Y"
  }
];
var INITIAL_CASES = [
  {
    caseId: "C01",
    mentorId: "M01",
    job: "공무원",
    track: "(가상) 지방직 일반행정",
    prepPeriod: "(가상) 1년",
    process: "(가상) 3학년 2학기부터 행정학·행정법 필기 준비, 4학년에 면접 스터디",
    advice: "(가상) 전공 수업이 필기에 그대로 도움이 됩니다"
  },
  {
    caseId: "C02",
    mentorId: "M02",
    job: "공기업",
    track: "(가상) 사무직",
    prepPeriod: "(가상) 8개월",
    process: "(가상) NCS 문제집 매일 1세트, 전공은 행정학 기출 위주",
    advice: "(가상) NCS는 시간 관리가 핵심입니다"
  },
  {
    caseId: "C03",
    mentorId: "M02",
    job: "공기업",
    track: "(가상) 면접",
    prepPeriod: "(가상) 2개월",
    process: "(가상) 현장실습 경험을 직무 역량과 연결, 모의면접 5회",
    advice: "(가상) 현장실습을 꼭 해보세요"
  },
  {
    caseId: "C04",
    mentorId: "M03",
    job: "민간기업",
    track: "(가상) 인사",
    prepPeriod: "(가상) 1년",
    process: "(가상) 인턴 후 인사 직무 자기소개서 준비",
    advice: "(가상) 인턴 경험이 큰 도움이 됐습니다"
  },
  {
    caseId: "C05",
    mentorId: "M05",
    job: "공무원",
    track: "(가상) 국가직 7급",
    prepPeriod: "(가상) 2년",
    process: "(가상) PSAT를 먼저 준비하고 전공은 행정학·헌법 위주로 정리",
    advice: "(가상) PSAT는 일찍 시작할수록 유리합니다"
  },
  {
    caseId: "C06",
    mentorId: "M06",
    job: "공기업",
    track: "(가상) 체험형 인턴",
    prepPeriod: "(가상) 6개월",
    process: "(가상) 인턴 기간에 업무 보고서 작성을 익히고 정규직 공채 준비",
    advice: "(가상) 인턴 경험이 자기소개서의 핵심 소재가 됐습니다"
  },
  {
    caseId: "C07",
    mentorId: "M07",
    job: "민간기업",
    track: "(가상) 정책 컨설팅",
    prepPeriod: "(가상) 1년",
    process: "(가상) 정책 공모전 2회 참가, 보고서 작성 포트폴리오 준비",
    advice: "(가상) 행정학 전공도 컨설팅 분야로 충분히 갈 수 있습니다"
  },
  {
    caseId: "C08",
    mentorId: "M08",
    job: "병원 및 NGO",
    track: "(가상) 병원 행정",
    prepPeriod: "(가상) 1년",
    process: "(가상) 병원행정사 자격증 취득, 병원 행정 실습",
    advice: "(가상) 보건행정 수업을 꼭 들어보세요"
  },
  {
    caseId: "C09",
    mentorId: "M09",
    job: "기타",
    track: "(가상) 연구직",
    prepPeriod: "(가상) 2년",
    process: "(가상) 대학원 진학 후 행정통계·정책평가 연구 보조",
    advice: "(가상) 학부 때 통계 프로그램을 다뤄본 경험이 도움이 됐습니다"
  },
  {
    caseId: "C10",
    mentorId: "M10",
    job: "공무원",
    track: "(가상) 사회복지직",
    prepPeriod: "(가상) 1년",
    process: "(가상) 사회복지사 자격 취득 후 필기 준비",
    advice: "(가상) 봉사활동 경험이 면접에 도움이 됐습니다"
  },
  {
    caseId: "C11",
    mentorId: "M05",
    job: "공무원",
    track: "(가상) 면접",
    prepPeriod: "(가상) 3개월",
    process: "(가상) 정책 이슈를 주 2회 정리하고 모의면접 반복",
    advice: "(가상) 면접에서는 행정학 개념을 실제 정책과 연결해 말하세요"
  }
];
var INITIAL_REPORTS = [
  {
    reportId: "R01",
    targetType: "answer",
    targetId: "Q07",
    reporterId: "S03",
    reason: "(가상) 광고성 내용으로 의심됨",
    status: "접수"
  }
];
