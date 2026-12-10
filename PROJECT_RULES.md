# PROJECT_RULES

앞으로 모든 단계에서 이 파일을 기준으로 개발한다.

## 서비스

- 이름: Hank (행정학과 재학생–졸업생 진로 연결 웹앱)
- 목적: 선배 인맥이나 연락처 없이도 재학생이 공개에 동의한 졸업생을 찾아 안전하게 진로 질문을 주고받게 한다
- 교육용 프로토타입이며 모든 데이터는 가상 데이터다

## 기술 규칙

- 순수 HTML·CSS·JavaScript만 사용. 프레임워크·외부 라이브러리·서버·외부 API·fetch·ES module 사용 금지
- 파일: index.html, style.css, data.js, app.js (script 태그로 data.js를 먼저, app.js를 나중에 불러옴)
- index.html을 더블클릭해서 열면 바로 실행되어야 함
- 데이터는 LocalStorage에 저장. 처음 실행할 때만 data.js의 가상 데이터를 넣고, 저장된 값은 덮어쓰지 않음
- 저장 키: hank_mentors, hank_questions, hank_cases, hank_reports
- 실제 인증·로그인은 만들지 않고 '가상 역할 선택'으로 대신함
- 실제 이름·연락처·이메일·학번은 데이터에도 화면에도 넣지 않음. 연락처 항목 자체를 두지 않음
- 기능을 추가할 때 기존 기능과 데이터 구조를 임의로 삭제·변경하지 않음

## 디자인

- 색상: 주황 #EE6A24(메인), 와인 #8C2F39(포인트·태그), 코코아 #2E211A(글자), 크림 #FBF6EE(배경)
- 따뜻하고 깔끔한 카드형 디자인, 모바일에서는 카드가 한 줄에 1개
- 모든 화면 하단에 "Hank · PA Innovation Lab 교육용 프로토타입 · 가상 데이터" 표시

## 용어와 값

띄어쓰기까지 반드시 그대로 사용한다.

- 직무: "공무원", "공기업", "민간기업", "병원 및 NGO", "기타"
- 공개동의 consent: "Y", "N"
- 승인상태 approval: "승인완료", "승인대기", "반려"
- 질문상태 status: "답변대기", "답변완료", "취소"
- 가상 역할: 학생 S01·S02·S03, 졸업생 M01·M02·M03·M04, 운영자 ADMIN(학생회 진로국)

## 데이터 구조

- mentors: mentorId, job, intro, certificates, career, story, consent, approval, rejectReason
- questions: questionId, authorId, mentorId, question, answer, status, createdAt, answeredAt, studentShare, mentorShare
- cases: caseId, mentorId, job, track, prepPeriod, process, advice
- reports: reportId, targetType, targetId, reporterId, reason, status("접수", "숨김", "기각")

## 핵심 처리 규칙

1. 공개 선배 = consent가 "Y"이고 approval이 "승인완료"인 선배. getPublicMentors(mentors) 함수 하나로만 판단하고 모든 화면이 이 함수를 사용
2. 질문은 작성자(authorId)와 대상 선배(mentorId)에게만 보임 (getVisibleQuestions 함수). 화면 시뮬레이션이며 실제 보안이 아님을 안내
3. 질문은 공개 선배에게만 등록 가능
4. 졸업생이 프로필 내용을 수정하면 "승인대기"로 바뀌고 운영자 승인 후 다시 공개
5. 공백만 있는 입력은 저장하지 않음

## 개발 방식

- 한 번에 한 단계만 진행. 먼저 구현 계획을 한국어로 설명하고 승인받은 뒤 구현
- 구현 후 바뀐 파일과 이유, 테스트 방법을 초보자도 알 수 있게 설명
- 테스트 데이터를 AI가 직접 수정하지 않음. 사람이 직접 확인
