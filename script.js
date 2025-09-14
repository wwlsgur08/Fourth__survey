// Firebase SDK
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.9.1/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.9.1/firebase-firestore.js";

// Firebase 설정 (기존 프로젝트와 동일)
const firebaseConfig = {
  apiKey: "AIzaSyA8bmJF4XSkZiK8uK-ESwxs-1Rpc6GML4U",
  authDomain: "starbase-2accb.firebaseapp.com",
  projectId: "starbase-2accb",
  storageBucket: "starbase-2accb.firebasestorage.app",
  messagingSenderId: "1072209005540",
  appId: "1:1072209005540:web:20b90950a2f637a20755f1",
  measurementId: "G-1K7LMHR35W",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// 5개 카테고리 Likert 문항 (third_survey 기반 38문항)
const likertQuestions = [
  // 내적 매력 인지 명확성 (6)
  { scale: '내적 매력 인지 명확성', q: "나는 나의 좋은 점, 즉 '매력'이 무엇인지 구체적으로 알고 있다.", reverse: false },
  { scale: '내적 매력 인지 명확성', q: '나는 나의 매력이 무엇인지 구체적으로 설명하기 어렵다.', reverse: true },
  { scale: '내적 매력 인지 명확성', q: '나는 나의 어떤 매력이 나를 다른 사람과 구별되는 특별한 사람으로 만드는지 이해하고 있다.', reverse: false },
  { scale: '내적 매력 인지 명확성', q: '나는 최근 나의 경험을 되돌아볼 때, 어떤 매력이 발휘되었는지 쉽게 떠올릴 수 있다.', reverse: false },
  { scale: '내적 매력 인지 명확성', q: '나는 앞으로 나의 매력을 어떻게 발전시키고 싶은지에 대한 계획이 있다.', reverse: false },
  { scale: '내적 매력 인지 명확성', q: "나는 나의 다양한 매력들이 모여 '나'라는 사람을 이룬다고 생각한다.", reverse: false },

  // 관계적 자신감 (6)
  { scale: '관계적 자신감', q: '나는 다른 사람들과 함께 있을 때, 나의 생각이나 의견을 편안하게 표현하는 편이다.', reverse: false },
  { scale: '관계적 자신감', q: '나는 다른 사람의 뛰어난 점을 보면, 나 자신과 비교하며 위축될 때가 많다.', reverse: true },
  { scale: '관계적 자신감', q: '나는 내가 무언가 불편할 때, 그것을 존중해달라고 다른 사람에게 요청하는 것을 망설이지 않는다.', reverse: false },
  { scale: '관계적 자신감', q: '나는 다른 사람과 의견 충돌이 있을 때, 건설적으로 해결해 나갈 자신이 있다.', reverse: false },
  { scale: '관계적 자신감', q: '나는 여러 사람이 있는 그룹 안에서 소속감을 느끼는 편이다.', reverse: false },
  { scale: '관계적 자신감', q: '나는 내가 좋아하는 사람들 앞에서 나의 솔직한 모습을 보여주는 것을 즐긴다.', reverse: false },

  // 자기 수용 (6)
  { scale: '자기 수용', q: '나는 나의 장점뿐만 아니라 단점까지도 나 자신의 일부로 받아들인다.', reverse: false },
  { scale: '자기 수용', q: '나는 스스로에게 실망할 때, 나 자신을 심하게 자책하는 경향이 있다.', reverse: true },
  { scale: '자기 수용', q: '나는 나의 모습이 완벽하지 않아도, 상관없다.', reverse: false },
  { scale: '자기 수용', q: '나는 나의 부정적인 감정(슬픔, 분노 등)을 느끼는 나 자신이 싫어질 때가 있다.', reverse: true },
  { scale: '자기 수용', q: '나는 다른 사람의 인정이나 칭찬이 없어도, 나 자신의 가치를 느낄 수 있다.', reverse: false },
  { scale: '자기 수용', q: '나는 다른 사람 앞에서 나의 진짜 모습을 보여주는 것이 두렵지 않다.', reverse: false },

  // 로젠버그 자아존중감 척도 (10)
  { scale: '로젠버그 자아존중감 척도', q: '전반적으로 나는 내 자신에 대해 만족한다.', reverse: false },
  { scale: '로젠버그 자아존중감 척도', q: '때때로 나는 내가 쓸모없는 사람이라고 생각한다.', reverse: true },
  { scale: '로젠버그 자아존중감 척도', q: '나는 내가 여러 가지 좋은 자질을 가지고 있다고 느낀다.', reverse: false },
  { scale: '로젠버그 자아존중감 척도', q: '나는 다른 사람들만큼 일을 잘 할 수 있다고 생각한다.', reverse: false },
  { scale: '로젠버그 자아존중감 척도', q: '나는 자랑스러워할 만한 것이 별로 없다고 느낀다.', reverse: true },
  { scale: '로젠버그 자아존중감 척도', q: '나는 때때로 내가 정말 쓸모없다고 느낀다.', reverse: true },
  { scale: '로젠버그 자아존중감 척도', q: '나는 적어도 다른 사람들과 동등하게 가치 있는 사람이라고 느낀다.', reverse: false },
  { scale: '로젠버그 자아존중감 척도', q: '나는 내 자신을 더 존중할 수 있었으면 좋겠다고 생각한다.', reverse: true },
  { scale: '로젠버그 자아존중감 척도', q: '나는 대체로 내가 실패자라는 생각이 든다.', reverse: true },
  { scale: '로젠버그 자아존중감 척도', q: '나는 내 자신에 대해 긍정적인 태도를 가지고 있다.', reverse: false },

  // 일반적 자기효능감 척도 (10) — third_survey와 동일 문항
  { scale: '일반적 자기효능감 척도', q: '나는 열심히 노력하면 어려운 일도 항상 해결할 수 있다.', reverse: false },
  { scale: '일반적 자기효능감 척도', q: '누군가 나에게 반대하더라도, 나는 내가 원하는 것을 얻을 방법을 찾을 수 있다.', reverse: false },
  { scale: '일반적 자기효능감 척도', q: '나는 나의 목표를 고수하고 성취하는 것이 쉽다.', reverse: false },
  { scale: '일반적 자기효능감 척도', q: '나는 예상치 못한 일이 생겨도 효과적으로 대처할 수 있다고 자신한다.', reverse: false },
  { scale: '일반적 자기효능감 척도', q: '나는 나의 기지를 발휘하여 예기치 못한 상황도 잘 처리할 수 있다.', reverse: false },
  { scale: '일반적 자기효능감 척도', q: '필요한 노력을 기울인다면 대부분의 문제를 해결할 수 있다.', reverse: false },
  { scale: '일반적 자기효능감 척도', q: '어려움에 직면했을 때, 나는 나의 대처 능력을 믿고 침착함을 유지할 수 있다.', reverse: false },
  { scale: '일반적 자기효능감 척도', q: '문제가 생기면, 나는 보통 여러 가지 해결책을 찾을 수 있다.', reverse: false },
  { scale: '일반적 자기효능감 척도', q: '곤란한 상황에 처해도, 나는 대개 해결책을 생각해낼 수 있다.', reverse: false },
  { scale: '일반적 자기효능감 척도', q: '나는 대개 어떤 일이 닥쳐도 잘 처리할 수 있다.', reverse: false },
];

const PAGES = ["page1", "page2", "page3"];

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("surveyForm");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const submitBtn = document.getElementById("submitBtn");
  const progressBar = document.getElementById("progressBar");

  let pageIndex = 0;

  renderLikertQuestions();
  updateUI();

  prevBtn.addEventListener("click", () => {
    if (pageIndex > 0) {
      pageIndex--;
      updateUI();
    }
  });

  nextBtn.addEventListener("click", () => {
    if (!validatePage(pageIndex)) return;
    if (pageIndex < PAGES.length - 2) {
      pageIndex++;
      updateUI();
    }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validatePage(pageIndex)) return;
    submitBtn.disabled = true;
    submitBtn.textContent = "제출 중...";

    try {
      const fd = new FormData(form);
      const data = {};
      for (const [k, v] of fd.entries()) data[k] = v;

      // Likert 수집 및 역채점
      const likertResults = {};
      const groups = document.querySelectorAll('#likertContainer .likert-group');
      groups.forEach((group, idx) => {
        const qid = group.dataset.qid;
        const isReverse = group.dataset.reverse === 'true';
        const originalValue = parseInt(data[qid], 10);
        likertResults[qid] = {
          question: likertQuestions[idx].q,
          scale: likertQuestions[idx].scale,
          value: originalValue,
        };
        if (isReverse) {
          likertResults[qid].reversedValue = 5 - originalValue; // 4점 척도 역채점
        }
        delete data[qid];
      });
      data.likertResponses = likertResults;

      // 메타 정보
      delete data.consent;
      data.surveyType = 'fourth';
      data.submittedAt = serverTimestamp();

      // Firestore 저장
      await addDoc(collection(db, 'surveyResponses'), data);

      // 완료 페이지로
      PAGES.forEach(id => document.getElementById(id).classList.remove('active'));
      document.getElementById('page3').classList.add('active');
      prevBtn.style.display = 'none';
      nextBtn.style.display = 'none';
      submitBtn.style.display = 'none';
      progressBar.style.width = '100%';
    } catch (err) {
      console.error(err);
      alert('제출 중 오류가 발생했습니다. 다시 시도해주세요.');
      submitBtn.disabled = false;
      submitBtn.textContent = "제출";
    }
  });

  document.getElementById('consent').addEventListener('change', () => {
    nextBtn.disabled = !document.getElementById('consent').checked;
  });

  function updateUI() {
    PAGES.forEach((id, i) => document.getElementById(id).classList.toggle('active', i === pageIndex));
    prevBtn.disabled = pageIndex === 0;
    nextBtn.style.display = pageIndex >= PAGES.length - 2 ? 'none' : 'inline-block';
    submitBtn.style.display = pageIndex >= PAGES.length - 2 ? 'inline-block' : 'none';
    // 진행도
    const pct = ((pageIndex) / (PAGES.length - 1)) * 100;
    document.getElementById('progressBar').style.width = `${pct}%`;
    // 첫 페이지에서는 동의 필수
    if (pageIndex === 0) {
      nextBtn.textContent = '다음';
      nextBtn.disabled = !document.getElementById('consent').checked;
    } else if (pageIndex === 1) {
      nextBtn.textContent = '다음';
    }
  }

  function validatePage(idx) {
    if (idx === 0) {
      const consent = document.getElementById('consent').checked;
      const nick = document.getElementById('anonymousNickname').value.trim();
      if (!consent) { alert('동의가 필요합니다.'); return false; }
      if (!nick) { alert('익명 닉네임을 입력해주세요.'); return false; }
      return true;
    }
    if (idx === 1) {
      // 모든 문항 체크 확인
      for (let i = 0; i < likertQuestions.length; i++) {
        const name = `q${i+1}`;
        if (!document.querySelector(`input[name="${name}"]:checked`)) {
          alert('모든 문항에 응답해주세요.');
          return false;
        }
      }
      return true;
    }
    return true;
  }

  function renderLikertQuestions() {
    const container = document.getElementById('likertContainer');
    container.innerHTML = '';
    likertQuestions.forEach((item, idx) => {
      const num = idx + 1;
      const group = document.createElement('div');
      group.className = 'likert-group';
      group.dataset.qid = `q${num}`;
      group.dataset.reverse = item.reverse ? 'true' : 'false';
      group.innerHTML = `
        <span class="qtext">${num}. ${item.q}</span>
        <div class="likert-scale">
          ${[1,2,3,4].map(v => `
            <label class="likert-option">
              <input type="radio" name="q${num}" value="${v}" required />
              ${labelFor(v)}
            </label>
          `).join('')}
        </div>
      `;
      container.appendChild(group);
    });
  }

  function labelFor(v) {
    return (
      v === 1 ? '전혀 그렇지 않다' :
      v === 2 ? '그렇지 않다' :
      v === 3 ? '그렇다' : '매우 그렇다'
    );
  }
});
