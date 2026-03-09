/* ================================================================
   AMINOFIT × 이소로운 — JavaScript
   ================================================================ */

// ── Navbar scroll effect ──────────────────────────────────────
const navbar = document.getElementById('navbar');
const onScroll = () => {
  if (window.scrollY > 40) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ── Hamburger / Mobile Menu ───────────────────────────────────
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const mobileLinks = document.querySelectorAll('.mobile-link');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  mobileMenu.classList.toggle('open');
});

mobileLinks.forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
  });
});

// ── Active nav highlight on scroll ───────────────────────────
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

const observerNavOptions = { rootMargin: '-40% 0px -55% 0px' };
const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => {
        link.classList.remove('active-nav');
        if (link.getAttribute('href') === `#${entry.target.id}`) {
          link.classList.add('active-nav');
        }
      });
    }
  });
}, observerNavOptions);

sections.forEach(section => navObserver.observe(section));

// ── Scroll reveal ─────────────────────────────────────────────
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      entry.target.style.transitionDelay = `${i * 0.05}s`;
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

// Apply reveal to brand cards, strategy blocks, tactic cards, roadmap items, phil values
const revealTargets = document.querySelectorAll(
  '.brand-card, .strategy-block, .tactic-card, .roadmap-item, .phil-value, .contact-wrap > *'
);
revealTargets.forEach(el => {
  el.classList.add('reveal');
  revealObserver.observe(el);
});

// ── Contact Form — Google Apps Script 연동 ────────────────────
// ✅ 배포 후 아래 URL을 Google Apps Script 웹앱 URL로 교체하세요.
const APPS_SCRIPT_URL = "여기에_Apps_Script_웹앱_URL_붙여넣기";

async function handleSubmit(e) {
  e.preventDefault();
  const form = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  const errorBox = document.getElementById('formError');
  const btn = document.getElementById('submitBtn');

  // 에러 박스 초기화
  if (errorBox) errorBox.style.display = 'none';

  // 버튼 로딩 상태
  btn.disabled = true;
  btn.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" width="18" height="18"
      style="animation:spin 1s linear infinite">
      <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"
        stroke-dasharray="28 28" stroke-linecap="round"/>
    </svg>
    전송 중...`;

  // 폼 데이터 수집
  const formData = {
    partnerName: document.getElementById('partnerName').value.trim(),
    company: document.getElementById('company').value.trim(),
    email: document.getElementById('email').value.trim(),
    strategy: document.getElementById('strategy').value,
    message: document.getElementById('message').value.trim(),
  };

  // Apps Script URL 미설정 시 데모 모드
  if (APPS_SCRIPT_URL.startsWith("여기에")) {
    console.warn("⚠️ Apps Script URL이 설정되지 않았습니다. 데모 모드로 동작합니다.");
    await new Promise(r => setTimeout(r, 1200));
    showSuccess(form, success);
    return;
  }

  try {
    // Google Apps Script는 CORS 때문에 no-cors 모드 사용
    // (no-cors: 응답을 읽을 수 없지만 요청은 전송됨)
    const response = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    // no-cors 모드에서는 응답 읽기 불가 → 전송 성공으로 처리
    showSuccess(form, success);

  } catch (err) {
    console.error("전송 오류:", err);
    btn.disabled = false;
    btn.innerHTML = `<span>다시 시도하기</span>
      <svg viewBox="0 0 24 24" fill="none">
        <path d="M5 12H19M13 6L19 12L13 18" stroke="currentColor"
          stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;

    // 오류 안내 표시 (없으면 alert)
    if (errorBox) {
      errorBox.style.display = 'flex';
    } else {
      alert("전송 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
    }
  }
}

/** 성공 UI 표시 */
function showSuccess(form, success) {
  form.style.display = 'none';
  success.classList.add('show');
}

// Spin animation for loader
const style = document.createElement('style');
style.textContent = `
  @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  .active-nav { color: #F0F4FF !important; }
`;
document.head.appendChild(style);

// ── Smooth anchor scroll ──────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// ── Parallax hero orbs ────────────────────────────────────────
const orbs = document.querySelectorAll('.hero-orb');
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  orbs.forEach((orb, i) => {
    const speed = 0.08 + i * 0.04;
    orb.style.transform = `translateY(${scrollY * speed}px)`;
  });
}, { passive: true });

// ── Tactic card hover color pulse ────────────────────────────
const tacticCards = document.querySelectorAll('.tactic-card');
tacticCards.forEach(card => {
  card.addEventListener('mouseenter', () => {
    card.style.transition = 'border-color 0.3s, box-shadow 0.3s, transform 0.3s';
    card.style.transform = 'translateY(-4px)';
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

// ── Counter animation on stats ────────────────────────────────
function animateCounter(el, target, suffix = '', decimals = 0) {
  const start = 0;
  const duration = 1500;
  const startTime = performance.now();

  const update = (currentTime) => {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = start + (target - start) * eased;
    el.textContent = decimals > 0 ? current.toFixed(decimals) + suffix : Math.floor(current) + suffix;
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const nums = entry.target.querySelectorAll('.stat-number');
      nums.forEach(num => {
        const em = num.querySelector('em');
        const suffix = em ? em.textContent : '';
        const raw = num.textContent.replace(suffix, '').trim();
        const value = parseFloat(raw);
        if (!isNaN(value)) {
          animateCounter(num, value, suffix);
          if (em) {
            setTimeout(() => {
              num.innerHTML = Math.floor(value) + (suffix ? `<em>${suffix}</em>` : '');
            }, 1600);
          }
        }
      });
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) statsObserver.observe(heroStats);
