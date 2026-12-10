var STORAGE_KEYS = {
  mentors: "hank_mentors",
  questions: "hank_questions",
  cases: "hank_cases",
  reports: "hank_reports"
};

var USER_OPTIONS = ["S01", "S02", "S03", "M01", "M02", "M03", "M04", "ADMIN"];
var PROFILE_LIMIT = 200;
var JOB_FILTERS = ["전체"].concat(JOB_OPTIONS);

var currentTab = "find";
var currentUser = "S01";
var selectedJob = "전체";
var searchKeyword = "";
var restoreKeywordFocus = false;
var keywordSelection = null;
var askingMentorId = "";
var questionDraft = "";
var focusAskField = false;
var editingQuestionId = "";
var caseSelectedJob = "전체";
var caseSearchKeyword = "";
var caseRestoreKeywordFocus = false;
var caseKeywordSelection = null;
var expandedCaseId = "";
var caseMentorFilter = "";
var caseAskNoticeId = "";
var shareSelectedJob = "전체";
var virtualToday = "";

function loadStored(key, initialValue) {
  var saved = localStorage.getItem(key);
  if (saved === null) {
    localStorage.setItem(key, JSON.stringify(initialValue));
    saved = localStorage.getItem(key);
  }
  return JSON.parse(saved);
}

function loadAll() {
  return {
    mentors: loadStored(STORAGE_KEYS.mentors, INITIAL_MENTORS),
    questions: loadStored(STORAGE_KEYS.questions, INITIAL_QUESTIONS),
    cases: loadStored(STORAGE_KEYS.cases, INITIAL_CASES),
    reports: loadStored(STORAGE_KEYS.reports, INITIAL_REPORTS)
  };
}

function getPublicMentors(mentors) {
  return mentors.filter(function (mentor) {
    return mentor.consent === "Y" && mentor.approval === "승인완료";
  });
}

function getVisibleCases(cases, mentors) {
  var publicMentors = getPublicMentors(mentors);
  return cases.filter(function (item) {
    return publicMentors.some(function (mentor) {
      return mentor.mentorId === item.mentorId;
    });
  });
}

function filterMentors(publicMentors, job, keyword) {
  var word = typeof keyword === "string" ? keyword.trim() : "";

  return publicMentors.filter(function (mentor) {
    var jobMatched = job === "전체" || mentor.job === job;
    if (!jobMatched) {
      return false;
    }
    if (word === "") {
      return true;
    }

    var text = mentor.intro + " " + mentor.certificates + " " + mentor.career;
    return text.indexOf(word) !== -1;
  });
}

function filterCases(visibleCases, job, keyword) {
  var word = typeof keyword === "string" ? keyword.trim() : "";

  return visibleCases.filter(function (item) {
    var jobMatched = job === "전체" || item.job === job;
    if (!jobMatched) {
      return false;
    }
    if (word === "") {
      return true;
    }

    var text = item.track + " " + item.process + " " + item.advice;
    return text.indexOf(word) !== -1;
  });
}

function hasText(value) {
  return typeof value === "string" && value.trim() !== "";
}

function normalizeField(value) {
  return typeof value === "string" ? value.trim() : "";
}

function isStudent(userId) {
  return userId === "S01" || userId === "S02" || userId === "S03";
}

function isMentor(userId) {
  return userId === "M01" || userId === "M02" || userId === "M03" || userId === "M04";
}

function padNumber(num) {
  return num < 10 ? "0" + num : String(num);
}

function formatNow() {
  var date = new Date();
  return date.getFullYear() + "-" + padNumber(date.getMonth() + 1) + "-" + padNumber(date.getDate()) + " " + padNumber(date.getHours()) + ":" + padNumber(date.getMinutes());
}

function formatToday() {
  var date = new Date();
  return date.getFullYear() + "-" + padNumber(date.getMonth() + 1) + "-" + padNumber(date.getDate());
}

function parseDateOnly(value) {
  if (typeof value !== "string") {
    return null;
  }
  var matched = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
  if (!matched) {
    return null;
  }
  var year = parseInt(matched[1], 10);
  var month = parseInt(matched[2], 10);
  var day = parseInt(matched[3], 10);
  var utc = Date.UTC(year, month - 1, day);
  var check = new Date(utc);
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    return null;
  }
  return utc;
}

function getReferenceToday() {
  if (parseDateOnly(virtualToday) !== null && /^\d{4}-\d{2}-\d{2}$/.test(virtualToday)) {
    return virtualToday;
  }
  return formatToday();
}

function isOverdueQuestion(item) {
  if (!item || item.status !== "답변대기") {
    return false;
  }
  var created = parseDateOnly(item.createdAt);
  var today = parseDateOnly(getReferenceToday());
  if (created === null || today === null) {
    return false;
  }
  return Math.floor((today - created) / 86400000) >= 7;
}

function sameJobPublicMentors(mentors, question) {
  var current = findMentorById(mentors, question.mentorId);
  if (!current) {
    return [];
  }
  return getPublicMentors(mentors).filter(function (mentor) {
    return mentor.job === current.job && mentor.mentorId !== question.mentorId;
  });
}

function reassignQuestion(questionId, newMentorId) {
  if (currentUser !== "ADMIN" || !hasText(newMentorId)) {
    return;
  }
  var data = loadAll();
  var target = null;
  data.questions.forEach(function (item) {
    if (item.questionId === questionId) {
      target = item;
    }
  });
  if (!target || !isOverdueQuestion(target)) {
    return;
  }
  var allowed = sameJobPublicMentors(data.mentors, target).some(function (mentor) {
    return mentor.mentorId === newMentorId;
  });
  if (!allowed) {
    return;
  }
  target.mentorId = newMentorId;
  saveQuestions(data.questions);
}

function saveQuestions(questions) {
  localStorage.setItem(STORAGE_KEYS.questions, JSON.stringify(questions));
}

function saveMentors(mentors) {
  localStorage.setItem(STORAGE_KEYS.mentors, JSON.stringify(mentors));
}

function getVisibleQuestions(questions, userId) {
  return questions.filter(function (item) {
    return item.authorId === userId || item.mentorId === userId;
  });
}

function getSharedAnswers(questions, mentors) {
  var publicMentors = getPublicMentors(mentors);
  var shared = [];

  questions.forEach(function (item) {
    if (item.status !== "답변완료" || item.studentShare !== "Y" || item.mentorShare !== "Y") {
      return;
    }

    var mentor = null;
    publicMentors.forEach(function (candidate) {
      if (candidate.mentorId === item.mentorId) {
        mentor = candidate;
      }
    });
    if (!mentor) {
      return;
    }

    shared.push({
      job: mentor.job,
      question: item.question,
      answer: item.answer
    });
  });

  return shared;
}

function nextQuestionId(questions) {
  var max = 0;

  questions.forEach(function (item) {
    if (typeof item.questionId !== "string") {
      return;
    }
    var matched = /^Q(\d+)$/.exec(item.questionId);
    if (!matched) {
      return;
    }
    var num = parseInt(matched[1], 10);
    if (num > max) {
      max = num;
    }
  });

  var next = String(max + 1);
  if (next.length < 2) {
    next = "0" + next;
  }
  return "Q" + next;
}

function showFormError(form, message) {
  var error = form.querySelector(".form-error");
  if (!error) {
    error = document.createElement("p");
    error.className = "form-error";
    form.insertBefore(error, form.querySelector("button"));
  }
  error.textContent = message || "내용을 입력해주세요";
}

function registerQuestion(mentorId, text, studentShare) {
  if (!isStudent(currentUser) || !hasText(text)) {
    return;
  }

  var data = loadAll();
  var allowed = getPublicMentors(data.mentors).some(function (mentor) {
    return mentor.mentorId === mentorId;
  });
  if (!allowed) {
    return;
  }

  data.questions.push({
    questionId: nextQuestionId(data.questions),
    authorId: currentUser,
    mentorId: mentorId,
    question: text.trim(),
    answer: "",
    status: "답변대기",
    createdAt: formatNow(),
    answeredAt: "",
    studentShare: studentShare === "Y" ? "Y" : "N",
    mentorShare: ""
  });
  saveQuestions(data.questions);
}

function updateQuestion(questionId, change) {
  var data = loadAll();
  data.questions.forEach(function (item) {
    if (item.questionId === questionId) {
      change(item);
    }
  });
  saveQuestions(data.questions);
}

function setupLogo() {
  var img = document.getElementById("logo-img");
  var fallback = document.getElementById("logo-fallback");

  img.addEventListener("load", function () {
    img.hidden = false;
    fallback.hidden = true;
  });

  img.addEventListener("error", function () {
    img.hidden = true;
    fallback.hidden = false;
  });

  img.src = "images/logo.png";
}

function visibleTabs() {
  var tabs = [
    { id: "find", label: "선배 찾기" },
    { id: "cases", label: "사례집" },
    { id: "shared", label: "답변 모아보기" },
    { id: "inbox", label: "내 질문함" }
  ];
  if (isMentor(currentUser)) {
    tabs.push({ id: "mypage", label: "마이페이지" });
  }
  if (currentUser === "ADMIN") {
    tabs.push({ id: "admin", label: "운영자" });
  }
  return tabs;
}

function ensureVisibleTab() {
  var allowed = visibleTabs().some(function (tab) {
    return tab.id === currentTab;
  });
  if (!allowed) {
    currentTab = "find";
  }
}

function renderTabs() {
  var nav = document.getElementById("main-tabs");
  nav.innerHTML = "";

  visibleTabs().forEach(function (tab) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "tab" + (tab.id === currentTab ? " active" : "");
    button.textContent = tab.label;
    button.addEventListener("click", function () {
      if (tab.id === "cases") {
        caseMentorFilter = "";
      }
      currentTab = tab.id;
      render();
    });
    nav.appendChild(button);
  });
}

function createMeta(label, value) {
  var line = document.createElement("p");
  line.className = "mentor-meta";

  var labelEl = document.createElement("span");
  labelEl.className = "meta-label";
  labelEl.textContent = label;
  line.appendChild(labelEl);
  line.appendChild(document.createTextNode(" " + value));
  return line;
}

function createMentorCard(mentor) {
  var card = document.createElement("article");
  card.className = "mentor-card";

  var top = document.createElement("div");
  top.className = "card-top";

  var idEl = document.createElement("p");
  idEl.className = "mentor-id";
  idEl.textContent = mentor.mentorId;

  var badge = document.createElement("span");
  badge.className = "job-badge";
  badge.textContent = mentor.job;

  top.appendChild(idEl);
  top.appendChild(badge);
  card.appendChild(top);

  var intro = document.createElement("p");
  intro.className = "mentor-intro";
  intro.textContent = mentor.intro;
  card.appendChild(intro);

  if (hasText(mentor.certificates)) {
    card.appendChild(createMeta("자격증", mentor.certificates));
  }

  if (hasText(mentor.career)) {
    card.appendChild(createMeta("경력", mentor.career));
  }

  if (isStudent(currentUser)) {
    var ask = document.createElement("button");
    ask.type = "button";
    ask.className = "ask-button";
    ask.textContent = "질문하기";
    ask.addEventListener("click", function () {
      askingMentorId = mentor.mentorId;
      questionDraft = "";
      focusAskField = true;
      render();
    });
    card.appendChild(ask);

    if (askingMentorId === mentor.mentorId) {
      card.appendChild(createAskForm(mentor));
    }
  }

  var viewCases = document.createElement("button");
  viewCases.type = "button";
  viewCases.className = "line-button";
  viewCases.textContent = "사례 보기";
  viewCases.addEventListener("click", function () {
    caseMentorFilter = mentor.mentorId;
    caseSelectedJob = "전체";
    caseSearchKeyword = "";
    caseRestoreKeywordFocus = false;
    caseKeywordSelection = null;
    expandedCaseId = "";
    caseAskNoticeId = "";
    currentTab = "cases";
    render();
  });
  card.appendChild(viewCases);

  return card;
}

function createAskForm(mentor) {
  var form = document.createElement("form");
  form.className = "question-form";

  var field = document.createElement("textarea");
  field.id = "ask-field";
  field.className = "text-field";
  field.rows = 3;
  field.placeholder = "질문을 입력하세요";
  field.setAttribute("aria-label", "질문");
  field.value = questionDraft;
  field.addEventListener("input", function () {
    questionDraft = field.value;
    var error = form.querySelector(".form-error");
    if (error) {
      error.remove();
    }
  });
  form.appendChild(field);

  var share = createShareConsentBox();
  form.appendChild(share.label);

  var submit = document.createElement("button");
  submit.type = "submit";
  submit.className = "ask-button";
  submit.textContent = "등록";
  form.appendChild(submit);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!hasText(field.value)) {
      showFormError(form);
      return;
    }
    registerQuestion(mentor.mentorId, field.value, share.checkbox.checked ? "Y" : "N");
    askingMentorId = "";
    questionDraft = "";
    render();
  });

  return form;
}

function createTextForm(label, initialValue, onSubmit) {
  var form = document.createElement("form");
  form.className = "question-form";

  var field = document.createElement("textarea");
  field.className = "text-field";
  field.rows = 3;
  field.value = initialValue;
  field.setAttribute("aria-label", label);
  form.appendChild(field);

  var submit = document.createElement("button");
  submit.type = "submit";
  submit.className = "ask-button";
  submit.textContent = label;
  form.appendChild(submit);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!hasText(field.value)) {
      showFormError(form);
      return;
    }
    onSubmit(field.value.trim());
  });

  return form;
}

function createQuestionCard(item) {
  var card = document.createElement("article");
  card.className = "question-card";

  var top = document.createElement("div");
  top.className = "card-top";

  var idEl = document.createElement("p");
  idEl.className = "mentor-id";
  idEl.textContent = item.questionId;

  var badge = document.createElement("span");
  badge.className = "job-badge";
  badge.textContent = item.status;

  var badges = document.createElement("div");
  badges.className = "badge-row";
  badges.appendChild(badge);
  if (isOverdueQuestion(item) && (isStudent(currentUser) || isMentor(currentUser))) {
    var overdue = document.createElement("span");
    overdue.className = "job-badge";
    overdue.textContent = "7일 미답변";
    badges.appendChild(overdue);
  }

  top.appendChild(idEl);
  top.appendChild(badges);
  card.appendChild(top);

  card.appendChild(createMeta("대상 선배", item.mentorId));
  card.appendChild(createMeta("질문", item.question));
  card.appendChild(createMeta("상태", item.status));
  card.appendChild(createMeta("등록일", item.createdAt));
  card.appendChild(createMeta("답변", hasText(item.answer) ? item.answer : "-"));

  var canEdit = isStudent(currentUser) && item.authorId === currentUser && item.status === "답변대기";
  if (canEdit) {
    var actions = document.createElement("div");
    actions.className = "question-actions";

    if (editingQuestionId === item.questionId) {
      actions.appendChild(createTextForm("저장", item.question, function (text) {
        updateQuestion(item.questionId, function (target) {
          if (target.authorId === currentUser && target.status === "답변대기") {
            target.question = text;
          }
        });
        editingQuestionId = "";
        render();
      }));
    } else {
      var edit = document.createElement("button");
      edit.type = "button";
      edit.className = "line-button";
      edit.textContent = "수정";
      edit.addEventListener("click", function () {
        editingQuestionId = item.questionId;
        render();
      });
      actions.appendChild(edit);
    }

    var cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "line-button";
    cancel.textContent = "취소";
    cancel.addEventListener("click", function () {
      updateQuestion(item.questionId, function (target) {
        if (target.authorId === currentUser && target.status === "답변대기") {
          target.status = "취소";
        }
      });
      editingQuestionId = "";
      render();
    });
    actions.appendChild(cancel);
    card.appendChild(actions);
  }

  var canAnswer = isMentor(currentUser) && item.mentorId === currentUser && item.status === "답변대기";
  if (canAnswer) {
    card.appendChild(createAnswerForm(item));
  }

  return card;
}

function createShareConsentBox() {
  var label = document.createElement("label");
  label.className = "check-row share-check";

  var checkbox = document.createElement("input");
  checkbox.type = "checkbox";

  var text = document.createElement("span");
  text.textContent = "답변이 완료되면 익명으로 모아보기에 공개해도 됩니다";

  label.appendChild(checkbox);
  label.appendChild(text);
  return { label: label, checkbox: checkbox };
}

function createAnswerForm(item) {
  var form = document.createElement("form");
  form.className = "question-form";

  var field = document.createElement("textarea");
  field.className = "text-field";
  field.rows = 3;
  field.setAttribute("aria-label", "답변 등록");
  form.appendChild(field);

  var share = createShareConsentBox();
  form.appendChild(share.label);

  var submit = document.createElement("button");
  submit.type = "submit";
  submit.className = "ask-button";
  submit.textContent = "답변 등록";
  form.appendChild(submit);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!hasText(field.value)) {
      showFormError(form);
      return;
    }
    updateQuestion(item.questionId, function (target) {
      if (target.mentorId === currentUser && target.status === "답변대기") {
        target.answer = field.value.trim();
        target.status = "답변완료";
        target.answeredAt = formatNow();
        target.mentorShare = share.checkbox.checked ? "Y" : "N";
      }
    });
    render();
  });

  return form;
}

function createJobFilters() {
  var group = document.createElement("div");
  group.className = "job-filters";
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", "직무");

  JOB_FILTERS.forEach(function (job) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "job-button" + (job === selectedJob ? " active" : "");
    button.textContent = job;
    button.setAttribute("aria-pressed", job === selectedJob ? "true" : "false");
    button.addEventListener("click", function () {
      selectedJob = job;
      render();
    });
    group.appendChild(button);
  });

  return group;
}

function createKeywordBar() {
  var bar = document.createElement("div");
  bar.className = "keyword-bar";

  var input = document.createElement("input");
  input.type = "text";
  input.id = "keyword-input";
  input.className = "keyword-input";
  input.placeholder = "소개·자격증·경력에 포함된 단어";
  input.setAttribute("aria-label", "키워드 검색");
  input.autocomplete = "off";
  input.value = searchKeyword;
  input.addEventListener("input", function () {
    searchKeyword = input.value;
    keywordSelection = {
      start: input.selectionStart,
      end: input.selectionEnd
    };
    restoreKeywordFocus = true;
    render();
  });
  bar.appendChild(input);

  var resetFilter = document.createElement("button");
  resetFilter.type = "button";
  resetFilter.className = "filter-reset";
  resetFilter.textContent = "초기화";
  resetFilter.addEventListener("click", function () {
    selectedJob = "전체";
    searchKeyword = "";
    restoreKeywordFocus = false;
    render();
  });
  bar.appendChild(resetFilter);

  return bar;
}

function createCaseJobFilters() {
  var group = document.createElement("div");
  group.className = "job-filters";
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", "직무");

  JOB_FILTERS.forEach(function (job) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "job-button" + (job === caseSelectedJob ? " active" : "");
    button.textContent = job;
    button.setAttribute("aria-pressed", job === caseSelectedJob ? "true" : "false");
    button.addEventListener("click", function () {
      caseSelectedJob = job;
      render();
    });
    group.appendChild(button);
  });

  return group;
}

function createCaseKeywordBar() {
  var bar = document.createElement("div");
  bar.className = "keyword-bar";

  var input = document.createElement("input");
  input.type = "text";
  input.id = "case-keyword-input";
  input.className = "keyword-input";
  input.placeholder = "세부 분야·준비 과정·조언에 포함된 단어";
  input.setAttribute("aria-label", "키워드 검색");
  input.autocomplete = "off";
  input.value = caseSearchKeyword;
  input.addEventListener("input", function () {
    caseSearchKeyword = input.value;
    caseKeywordSelection = {
      start: input.selectionStart,
      end: input.selectionEnd
    };
    caseRestoreKeywordFocus = true;
    render();
  });
  bar.appendChild(input);

  var resetFilter = document.createElement("button");
  resetFilter.type = "button";
  resetFilter.className = "filter-reset";
  resetFilter.textContent = "초기화";
  resetFilter.addEventListener("click", function () {
    caseSelectedJob = "전체";
    caseSearchKeyword = "";
    caseMentorFilter = "";
    caseRestoreKeywordFocus = false;
    render();
  });
  bar.appendChild(resetFilter);

  return bar;
}

function createCaseCard(item) {
  var card = document.createElement("article");
  card.className = "mentor-card";

  var top = document.createElement("div");
  top.className = "card-top";

  var idEl = document.createElement("p");
  idEl.className = "mentor-id";
  idEl.textContent = item.caseId;

  var badge = document.createElement("span");
  badge.className = "job-badge";
  badge.textContent = item.job;

  top.appendChild(idEl);
  top.appendChild(badge);
  card.appendChild(top);

  card.appendChild(createMeta("세부 분야", item.track));
  card.appendChild(createMeta("준비 기간", item.prepPeriod));
  card.appendChild(createMeta("작성 선배", item.mentorId));

  var expanded = expandedCaseId === item.caseId;
  var toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "line-button";
  toggle.textContent = expanded ? "접기" : "자세히 보기";
  toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
  toggle.addEventListener("click", function () {
    expandedCaseId = expanded ? "" : item.caseId;
    render();
  });
  card.appendChild(toggle);

  if (expanded) {
    card.appendChild(createMeta("준비 과정", item.process));
    card.appendChild(createMeta("조언", item.advice));
  }

  var ask = document.createElement("button");
  ask.type = "button";
  ask.className = "ask-button";
  ask.textContent = "이 선배에게 질문하기";
  ask.addEventListener("click", function () {
    if (!isStudent(currentUser)) {
      caseAskNoticeId = item.caseId;
      render();
      return;
    }
    caseAskNoticeId = "";
    currentTab = "find";
    selectedJob = "전체";
    searchKeyword = "";
    restoreKeywordFocus = false;
    keywordSelection = null;
    askingMentorId = item.mentorId;
    questionDraft = "";
    focusAskField = true;
    render();
  });
  card.appendChild(ask);

  if (caseAskNoticeId === item.caseId && !isStudent(currentUser)) {
    var notice = document.createElement("p");
    notice.className = "ask-notice";
    notice.textContent = "학생 역할에서 질문할 수 있습니다";
    card.appendChild(notice);
  }

  return card;
}

function renderCases(cases, mentors) {
  var visibleCases = getVisibleCases(cases, mentors);
  var scopedCases = visibleCases;
  if (caseMentorFilter !== "") {
    scopedCases = visibleCases.filter(function (item) {
      return item.mentorId === caseMentorFilter;
    });
  }
  var results = filterCases(scopedCases, caseSelectedJob, caseSearchKeyword);
  var main = document.getElementById("app");
  main.innerHTML = "";

  var section = document.createElement("section");
  section.appendChild(createSectionTitle("사례집"));

  var head = document.createElement("div");
  head.className = "find-head";

  var count = document.createElement("p");
  count.className = "public-count";
  count.textContent = "공개 선배의 사례 " + visibleCases.length + "건";
  head.appendChild(count);
  section.appendChild(head);

  section.appendChild(createCaseJobFilters());
  section.appendChild(createCaseKeywordBar());

  if (caseMentorFilter !== "") {
    var mentorNote = document.createElement("p");
    mentorNote.className = "guide-note";
    mentorNote.textContent = caseMentorFilter + " 선배의 사례만 보는 중";
    section.appendChild(mentorNote);
  }

  var resultCount = document.createElement("p");
  resultCount.className = "result-count";
  resultCount.textContent = "검색 결과 " + results.length + "건";
  section.appendChild(resultCount);

  if (results.length === 0) {
    var noResult = document.createElement("p");
    noResult.className = "empty-message";
    noResult.textContent = "해당 조건에 맞는 사례가 없습니다";
    section.appendChild(noResult);
  } else {
    var list = document.createElement("div");
    list.className = "mentor-list";
    results.forEach(function (item) {
      list.appendChild(createCaseCard(item));
    });
    section.appendChild(list);
  }

  main.appendChild(section);

  if (caseRestoreKeywordFocus) {
    var keywordInput = document.getElementById("case-keyword-input");
    if (keywordInput) {
      keywordInput.focus();
      if (caseKeywordSelection) {
        keywordInput.setSelectionRange(caseKeywordSelection.start, caseKeywordSelection.end);
      }
    }
    caseRestoreKeywordFocus = false;
  }
}

function renderFind(mentors) {
  var publicMentors = getPublicMentors(mentors);
  var results = filterMentors(publicMentors, selectedJob, searchKeyword);
  var main = document.getElementById("app");
  main.innerHTML = "";

  var section = document.createElement("section");

  var title = document.createElement("h2");
  title.className = "section-title";
  title.textContent = "선배 찾기";
  section.appendChild(title);

  var head = document.createElement("div");
  head.className = "find-head";

  var count = document.createElement("p");
  count.className = "public-count";
  count.textContent = "공개된 선배 " + publicMentors.length + "명";
  head.appendChild(count);

  var resetButton = document.createElement("button");
  resetButton.type = "button";
  resetButton.className = "reset-button";
  resetButton.textContent = "가상 데이터 초기화";
  resetButton.addEventListener("click", resetData);
  head.appendChild(resetButton);
  section.appendChild(head);

  section.appendChild(createJobFilters());
  section.appendChild(createKeywordBar());

  var resultCount = document.createElement("p");
  resultCount.className = "result-count";
  resultCount.textContent = "검색 결과 " + results.length + "명";
  section.appendChild(resultCount);

  if (publicMentors.length === 0) {
    var noPublic = document.createElement("p");
    noPublic.className = "empty-message";
    noPublic.textContent = "현재 공개된 선배가 없습니다";
    section.appendChild(noPublic);
  } else if (results.length === 0) {
    var noResult = document.createElement("p");
    noResult.className = "empty-message";
    noResult.textContent = "조건에 맞는 공개 선배가 없습니다";
    section.appendChild(noResult);
  } else {
    var list = document.createElement("div");
    list.className = "mentor-list";
    results.forEach(function (mentor) {
      list.appendChild(createMentorCard(mentor));
    });
    section.appendChild(list);
  }

  main.appendChild(section);

  if (restoreKeywordFocus) {
    var keywordInput = document.getElementById("keyword-input");
    if (keywordInput) {
      keywordInput.focus();
      if (keywordSelection) {
        keywordInput.setSelectionRange(keywordSelection.start, keywordSelection.end);
      }
    }
    restoreKeywordFocus = false;
  }

  if (focusAskField) {
    var askField = document.getElementById("ask-field");
    if (askField) {
      askField.focus();
    }
    focusAskField = false;
  }
}

function createShareJobFilters() {
  var group = document.createElement("div");
  group.className = "job-filters";
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", "직무");

  JOB_FILTERS.forEach(function (job) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "job-button" + (job === shareSelectedJob ? " active" : "");
    button.textContent = job;
    button.setAttribute("aria-pressed", job === shareSelectedJob ? "true" : "false");
    button.addEventListener("click", function () {
      shareSelectedJob = job;
      render();
    });
    group.appendChild(button);
  });

  return group;
}

function createSharedCard(item) {
  var card = document.createElement("article");
  card.className = "question-card";

  var top = document.createElement("div");
  top.className = "card-top";

  var who = document.createElement("p");
  who.className = "mentor-id";
  who.textContent = "익명 재학생";

  var badge = document.createElement("span");
  badge.className = "job-badge";
  badge.textContent = item.job;

  top.appendChild(who);
  top.appendChild(badge);
  card.appendChild(top);

  card.appendChild(createMeta("질문", item.question));
  card.appendChild(createMeta("답변", item.answer));
  return card;
}

function renderShared(questions, mentors) {
  var shared = getSharedAnswers(questions, mentors);
  var results = shared.filter(function (item) {
    return shareSelectedJob === "전체" || item.job === shareSelectedJob;
  });
  var main = document.getElementById("app");
  main.innerHTML = "";

  var section = document.createElement("section");
  section.appendChild(createSectionTitle("답변 모아보기"));
  section.appendChild(createShareJobFilters());

  var count = document.createElement("p");
  count.className = "result-count";
  count.textContent = "공개된 답변 " + results.length + "건";
  section.appendChild(count);

  if (results.length === 0) {
    var empty = document.createElement("p");
    empty.className = "empty-message";
    empty.textContent = "아직 공개된 답변이 없습니다";
    section.appendChild(empty);
  } else {
    var list = document.createElement("div");
    list.className = "question-list";
    results.forEach(function (item) {
      list.appendChild(createSharedCard(item));
    });
    section.appendChild(list);
  }

  main.appendChild(section);
}

function renderInbox(questions) {
  var visible = getVisibleQuestions(questions, currentUser);
  var main = document.getElementById("app");
  main.innerHTML = "";

  var section = document.createElement("section");

  var title = document.createElement("h2");
  title.className = "section-title";
  title.textContent = "내 질문함";
  section.appendChild(title);

  if (isMentor(currentUser)) {
    var unanswered = visible.filter(function (item) {
      return item.mentorId === currentUser && item.status === "답변대기";
    }).length;
    var banner = document.createElement("p");
    banner.className = "unread-count";
    banner.textContent = "답변하지 않은 질문 " + unanswered + "건";
    section.appendChild(banner);
  }

  if (visible.length === 0) {
    var empty = document.createElement("p");
    empty.className = "empty-message";
    empty.textContent = "표시할 질문이 없습니다";
    section.appendChild(empty);
  } else {
    var list = document.createElement("div");
    list.className = "question-list";
    visible.forEach(function (item) {
      list.appendChild(createQuestionCard(item));
    });
    section.appendChild(list);
  }

  var note = document.createElement("p");
  note.className = "privacy-note";
  note.textContent = "비공개 표시는 가상 역할에 따른 화면 시뮬레이션이며 실제 보안 기능이 아닙니다";
  section.appendChild(note);

  main.appendChild(section);
}

function resetData() {
  var ok = window.confirm("가상 데이터를 처음 값으로 되돌릴까요?");
  if (!ok) {
    return;
  }

  localStorage.setItem(STORAGE_KEYS.mentors, JSON.stringify(INITIAL_MENTORS));
  localStorage.setItem(STORAGE_KEYS.questions, JSON.stringify(INITIAL_QUESTIONS));
  localStorage.setItem(STORAGE_KEYS.cases, JSON.stringify(INITIAL_CASES));
  localStorage.setItem(STORAGE_KEYS.reports, JSON.stringify(INITIAL_REPORTS));
  askingMentorId = "";
  questionDraft = "";
  editingQuestionId = "";
  caseSelectedJob = "전체";
  caseSearchKeyword = "";
  caseRestoreKeywordFocus = false;
  caseKeywordSelection = null;
  expandedCaseId = "";
  caseMentorFilter = "";
  caseAskNoticeId = "";
  shareSelectedJob = "전체";
  render();
}

function findMentorById(mentors, mentorId) {
  var found = null;
  mentors.forEach(function (mentor) {
    if (mentor.mentorId === mentorId) {
      found = mentor;
    }
  });
  return found;
}

function updateMentor(mentorId, change) {
  var data = loadAll();
  var updated = false;
  data.mentors.forEach(function (mentor) {
    if (mentor.mentorId === mentorId) {
      change(mentor);
      updated = true;
    }
  });
  if (updated) {
    saveMentors(data.mentors);
  }
}

function profileTooLong(fields) {
  return fields.intro.length > PROFILE_LIMIT
    || fields.certificates.length > PROFILE_LIMIT
    || fields.career.length > PROFILE_LIMIT
    || fields.story.length > PROFILE_LIMIT;
}

function saveMentorProfile(fields) {
  if (!isMentor(currentUser) || !hasText(fields.intro) || profileTooLong(fields)) {
    return;
  }
  updateMentor(currentUser, function (mentor) {
    var contentChanged = normalizeField(mentor.intro) !== fields.intro
      || normalizeField(mentor.certificates) !== fields.certificates
      || normalizeField(mentor.career) !== fields.career
      || normalizeField(mentor.story) !== fields.story;
    mentor.intro = fields.intro;
    mentor.certificates = fields.certificates;
    mentor.career = fields.career;
    mentor.story = fields.story;
    if (fields.consent === "Y" || fields.consent === "N") {
      mentor.consent = fields.consent;
    }
    if (contentChanged) {
      mentor.approval = "승인대기";
      mentor.rejectReason = "";
    }
  });
}

function approveMentor(mentorId) {
  if (currentUser !== "ADMIN") {
    return;
  }
  updateMentor(mentorId, function (mentor) {
    if (mentor.approval !== "승인대기") {
      return;
    }
    mentor.approval = "승인완료";
    mentor.rejectReason = "";
  });
}

function rejectMentor(mentorId, reason) {
  var text = normalizeField(reason);
  if (currentUser !== "ADMIN" || !hasText(text)) {
    return;
  }
  updateMentor(mentorId, function (mentor) {
    if (mentor.approval !== "승인대기") {
      return;
    }
    mentor.approval = "반려";
    mentor.rejectReason = text;
  });
}

function clearFormErrorOnInput(form) {
  function removeError() {
    var error = form.querySelector(".form-error");
    if (error) {
      error.remove();
    }
  }
  form.addEventListener("input", removeError);
  form.addEventListener("change", removeError);
}

function createLabeledTextarea(label, value) {
  var block = document.createElement("label");
  block.className = "field-block";

  var name = document.createElement("span");
  name.className = "field-label";
  name.textContent = label;

  var field = document.createElement("textarea");
  field.className = "text-field";
  field.rows = 3;
  field.value = typeof value === "string" ? value : "";

  block.appendChild(name);
  block.appendChild(field);
  return { block: block, field: field };
}

function createConsentField(current) {
  var block = document.createElement("label");
  block.className = "field-block";

  var name = document.createElement("span");
  name.className = "field-label";
  name.textContent = "공개동의";

  var select = document.createElement("select");
  select.className = "consent-select";
  ["Y", "N"].forEach(function (value) {
    var option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  });
  select.value = current === "N" ? "N" : "Y";

  block.appendChild(name);
  block.appendChild(select);
  return { block: block, field: select };
}

function createSectionTitle(text) {
  var title = document.createElement("h2");
  title.className = "section-title";
  title.textContent = text;
  return title;
}

function createProfileCard(mentor) {
  var card = document.createElement("article");
  card.className = "question-card";

  var top = document.createElement("div");
  top.className = "card-top";

  var idEl = document.createElement("p");
  idEl.className = "mentor-id";
  idEl.textContent = mentor.mentorId;

  var badge = document.createElement("span");
  badge.className = "job-badge";
  badge.textContent = mentor.job;

  top.appendChild(idEl);
  top.appendChild(badge);
  card.appendChild(top);

  card.appendChild(createMeta("승인상태", mentor.approval));
  if (mentor.approval === "반려") {
    card.appendChild(createMeta("반려 사유", hasText(mentor.rejectReason) ? mentor.rejectReason : "-"));
  }
  if (mentor.approval === "승인대기") {
    var waiting = document.createElement("p");
    waiting.className = "ask-notice";
    waiting.textContent = "운영자 확인 후 다시 공개됩니다";
    card.appendChild(waiting);
  }

  var form = document.createElement("form");
  form.className = "profile-form";

  var intro = createLabeledTextarea("소개", mentor.intro);
  var certificates = createLabeledTextarea("자격증", mentor.certificates);
  var career = createLabeledTextarea("경력", mentor.career);
  var story = createLabeledTextarea("경험 정리", mentor.story);
  var consent = createConsentField(mentor.consent);

  form.appendChild(intro.block);
  form.appendChild(certificates.block);
  form.appendChild(career.block);
  form.appendChild(story.block);
  form.appendChild(consent.block);

  var submit = document.createElement("button");
  submit.type = "submit";
  submit.className = "ask-button";
  submit.textContent = "저장";
  form.appendChild(submit);
  clearFormErrorOnInput(form);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var fields = {
      intro: normalizeField(intro.field.value),
      certificates: normalizeField(certificates.field.value),
      career: normalizeField(career.field.value),
      story: normalizeField(story.field.value),
      consent: consent.field.value === "N" ? "N" : "Y"
    };
    if (!hasText(fields.intro)) {
      showFormError(form, "내용을 입력해주세요");
      return;
    }
    if (profileTooLong(fields)) {
      showFormError(form, "각 항목은 200자 이하로 입력해주세요");
      return;
    }
    saveMentorProfile(fields);
    render();
  });

  card.appendChild(form);
  return card;
}

function renderMypage(mentors) {
  var mentor = findMentorById(mentors, currentUser);
  var main = document.getElementById("app");
  main.innerHTML = "";

  var section = document.createElement("section");
  section.appendChild(createSectionTitle("마이페이지"));

  if (!mentor || mentor.mentorId !== currentUser) {
    var empty = document.createElement("p");
    empty.className = "empty-message";
    empty.textContent = "표시할 프로필이 없습니다";
    section.appendChild(empty);
    main.appendChild(section);
    return;
  }

  section.appendChild(createProfileCard(mentor));
  main.appendChild(section);
}

function createAdminCard(mentor) {
  var card = document.createElement("article");
  card.className = "question-card";

  var top = document.createElement("div");
  top.className = "card-top";

  var idEl = document.createElement("p");
  idEl.className = "mentor-id";
  idEl.textContent = mentor.mentorId;

  var badge = document.createElement("span");
  badge.className = "job-badge";
  badge.textContent = mentor.job;

  top.appendChild(idEl);
  top.appendChild(badge);
  card.appendChild(top);

  card.appendChild(createMeta("소개", hasText(mentor.intro) ? mentor.intro : "-"));
  card.appendChild(createMeta("자격증", hasText(mentor.certificates) ? mentor.certificates : "-"));
  card.appendChild(createMeta("경력", hasText(mentor.career) ? mentor.career : "-"));
  card.appendChild(createMeta("경험 정리", hasText(mentor.story) ? mentor.story : "-"));

  var approveForm = document.createElement("form");
  approveForm.className = "admin-block";

  var checkLabel = document.createElement("label");
  checkLabel.className = "check-row";

  var checkbox = document.createElement("input");
  checkbox.type = "checkbox";

  var checkText = document.createElement("span");
  checkText.textContent = "졸업 여부 확인함(모의)";

  checkLabel.appendChild(checkbox);
  checkLabel.appendChild(checkText);
  approveForm.appendChild(checkLabel);

  var approveButton = document.createElement("button");
  approveButton.type = "submit";
  approveButton.className = "ask-button";
  approveButton.textContent = "승인";
  approveForm.appendChild(approveButton);
  clearFormErrorOnInput(approveForm);

  approveForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!checkbox.checked) {
      showFormError(approveForm, "졸업 여부 확인함(모의)을 체크해주세요");
      return;
    }
    approveMentor(mentor.mentorId);
    render();
  });
  card.appendChild(approveForm);

  var rejectForm = document.createElement("form");
  rejectForm.className = "admin-block";

  var reasonLabel = document.createElement("label");
  reasonLabel.className = "field-block";

  var reasonName = document.createElement("span");
  reasonName.className = "field-label";
  reasonName.textContent = "반려 사유";

  var reasonField = document.createElement("textarea");
  reasonField.className = "text-field";
  reasonField.rows = 3;
  reasonField.setAttribute("aria-label", "반려 사유");

  reasonLabel.appendChild(reasonName);
  reasonLabel.appendChild(reasonField);
  rejectForm.appendChild(reasonLabel);

  var rejectButton = document.createElement("button");
  rejectButton.type = "submit";
  rejectButton.className = "line-button";
  rejectButton.textContent = "반려";
  rejectForm.appendChild(rejectButton);
  clearFormErrorOnInput(rejectForm);

  rejectForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!hasText(reasonField.value)) {
      showFormError(rejectForm, "내용을 입력해주세요");
      return;
    }
    rejectMentor(mentor.mentorId, reasonField.value);
    render();
  });
  card.appendChild(rejectForm);

  return card;
}

function createVirtualTodayField() {
  var block = document.createElement("label");
  block.className = "field-block virtual-today";

  var name = document.createElement("span");
  name.className = "field-label";
  name.textContent = "가상 오늘 날짜";

  var input = document.createElement("input");
  input.type = "date";
  input.className = "date-field";
  input.value = virtualToday;
  input.setAttribute("aria-label", "가상 오늘 날짜");
  input.addEventListener("change", function () {
    virtualToday = parseDateOnly(input.value) !== null ? input.value : "";
    render();
  });

  var hint = document.createElement("span");
  hint.className = "field-hint";
  hint.textContent = "비워 두면 실제 오늘 날짜로 계산합니다";

  block.appendChild(name);
  block.appendChild(input);
  block.appendChild(hint);
  return block;
}

function createOverdueCard(item, mentors) {
  var card = document.createElement("article");
  card.className = "question-card";

  var top = document.createElement("div");
  top.className = "card-top";

  var idEl = document.createElement("p");
  idEl.className = "mentor-id";
  idEl.textContent = item.questionId;

  var badge = document.createElement("span");
  badge.className = "job-badge";
  badge.textContent = "7일 미답변";

  top.appendChild(idEl);
  top.appendChild(badge);
  card.appendChild(top);

  var mentor = findMentorById(mentors, item.mentorId);
  card.appendChild(createMeta("작성 학생", item.authorId));
  card.appendChild(createMeta("대상 선배", item.mentorId));
  card.appendChild(createMeta("직무", mentor ? mentor.job : "-"));
  card.appendChild(createMeta("질문", item.question));
  card.appendChild(createMeta("등록일", item.createdAt));

  var candidates = sameJobPublicMentors(mentors, item);
  if (candidates.length === 0) {
    var none = document.createElement("p");
    none.className = "ask-notice";
    none.textContent = "같은 직무의 다른 공개 선배가 없습니다";
    card.appendChild(none);
    return card;
  }

  var form = document.createElement("form");
  form.className = "admin-block";

  var selectLabel = document.createElement("label");
  selectLabel.className = "field-block";

  var selectName = document.createElement("span");
  selectName.className = "field-label";
  selectName.textContent = "재배정 선배";

  var select = document.createElement("select");
  select.className = "consent-select";
  select.setAttribute("aria-label", "재배정 선배");
  candidates.forEach(function (candidate) {
    var option = document.createElement("option");
    option.value = candidate.mentorId;
    option.textContent = candidate.mentorId;
    select.appendChild(option);
  });

  selectLabel.appendChild(selectName);
  selectLabel.appendChild(select);
  form.appendChild(selectLabel);

  var button = document.createElement("button");
  button.type = "submit";
  button.className = "ask-button";
  button.textContent = "재배정";
  form.appendChild(button);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    reassignQuestion(item.questionId, select.value);
    render();
  });
  card.appendChild(form);

  return card;
}

function renderAdmin(mentors, questions) {
  var pending = mentors.filter(function (mentor) {
    return mentor.approval === "승인대기";
  });
  var overdue = questions.filter(function (item) {
    return isOverdueQuestion(item);
  });
  var main = document.getElementById("app");
  main.innerHTML = "";

  var section = document.createElement("section");
  section.appendChild(createSectionTitle("운영자"));
  section.appendChild(createVirtualTodayField());

  var note = document.createElement("p");
  note.className = "guide-note";
  note.textContent = "졸업 여부 확인은 모의 절차이며 실제 학교 인증이 아닙니다";
  section.appendChild(note);

  var count = document.createElement("p");
  count.className = "section-count";
  count.textContent = "승인대기 " + pending.length + "명";
  section.appendChild(count);

  if (pending.length === 0) {
    var empty = document.createElement("p");
    empty.className = "empty-message";
    empty.textContent = "승인대기인 선배가 없습니다";
    section.appendChild(empty);
  } else {
    var list = document.createElement("div");
    list.className = "question-list";
    pending.forEach(function (mentor) {
      list.appendChild(createAdminCard(mentor));
    });
    section.appendChild(list);
  }

  var overdueWrap = document.createElement("div");
  overdueWrap.className = "overdue-section";

  var overdueTitle = document.createElement("h3");
  overdueTitle.className = "section-title";
  overdueTitle.textContent = "7일 미답변";
  overdueWrap.appendChild(overdueTitle);

  var overdueCount = document.createElement("p");
  overdueCount.className = "section-count";
  overdueCount.textContent = "7일 미답변 " + overdue.length + "건";
  overdueWrap.appendChild(overdueCount);

  if (overdue.length === 0) {
    var overdueEmpty = document.createElement("p");
    overdueEmpty.className = "empty-message";
    overdueEmpty.textContent = "7일 미답변 질문이 없습니다";
    overdueWrap.appendChild(overdueEmpty);
  } else {
    var overdueList = document.createElement("div");
    overdueList.className = "question-list";
    overdue.forEach(function (item) {
      overdueList.appendChild(createOverdueCard(item, mentors));
    });
    overdueWrap.appendChild(overdueList);
  }

  section.appendChild(overdueWrap);
  main.appendChild(section);
}

function render() {
  ensureVisibleTab();
  var data = loadAll();
  renderTabs();

  if (currentTab === "cases") {
    renderCases(data.cases, data.mentors);
  } else if (currentTab === "shared") {
    renderShared(data.questions, data.mentors);
  } else if (currentTab === "inbox") {
    renderInbox(data.questions);
  } else if (currentTab === "mypage") {
    renderMypage(data.mentors);
  } else if (currentTab === "admin") {
    renderAdmin(data.mentors, data.questions);
  } else {
    renderFind(data.mentors);
  }
}

function setupRoleBar() {
  var bar = document.getElementById("role-bar");
  var label = document.createElement("label");
  label.htmlFor = "current-user";
  label.textContent = "현재 사용자(가상)";

  var select = document.createElement("select");
  select.id = "current-user";
  USER_OPTIONS.forEach(function (userId) {
    var option = document.createElement("option");
    option.value = userId;
    option.textContent = userId;
    select.appendChild(option);
  });
  select.value = currentUser;
  select.addEventListener("change", function () {
    currentUser = select.value;
    askingMentorId = "";
    questionDraft = "";
    editingQuestionId = "";
    expandedCaseId = "";
    caseAskNoticeId = "";
    render();
  });

  bar.appendChild(label);
  bar.appendChild(select);
}

setupLogo();
setupRoleBar();
render();
