// OVERFLOW EXHIBITION — RSVP · MOMENTS · ADMIN
// Firebase 설정이 없으면 "미리보기 모드"로 동작합니다 (저장 안 됨).
const V = '10.12.2';
const cfg = window.FIREBASE_CONFIG || {};
const LIVE = !!cfg.apiKey && !cfg.apiKey.startsWith('YOUR');
const $ = id => document.getElementById(id);
const safeSrc = s => (typeof s === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s)) ? s : '';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let fb = null;
if (LIVE) {
  try {
    const [appM, authM, fsM] = await Promise.all([
      import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`),
      import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`),
    ]);
    const app = appM.initializeApp(cfg);
    fb = { ...authM, ...fsM, auth: authM.getAuth(app), db: fsM.getFirestore(app) };
  } catch (e) { console.error('Firebase 초기화 실패', e); }
}

async function guest() {
  if (!fb) return null;
  if (fb.auth.currentUser) return fb.auth.currentUser;
  return (await fb.signInAnonymously(fb.auth)).user;
}

/* ---------- RSVP 메일 알림 (FormSubmit) ----------
   받는 사람을 바꾸려면 아래 두 주소만 고치면 됩니다.
   주소를 바꾸면 첫 신청 때 그 주소로 '확인(Activate)' 메일이 한 번 옵니다. 눌러야 그다음부터 알림이 옵니다. */
const NOTIFY_TO = 'joon.kim@educlesia.com';
const NOTIFY_CC = 'creativemeriel@gmail.com,hello@2mm.or.kr'; // 여러 명은 쉼표로 구분
function notifyRSVP(d) {
  const body = {
    _subject: `[OVERFLOW RSVP] ${d.name} · ${d.date} · ${d.guests}명`,
    _cc: NOTIFY_CC, _template: 'table', _captcha: 'false',
    '이름': d.name, '연락처': d.phone, '날짜': d.date,
    '시간대': (d.times || []).map(t => t.replace(':00', '시')).join(', '),
    '소개 작가': (d.host || []).join(', '), '인원': d.guests + '명', '메시지': d.msg || '-',
  };
  fetch('https://formsubmit.co/ajax/' + NOTIFY_TO, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body),
  }).catch(e => console.warn('메일 알림 실패(신청은 저장됨)', e));
}

/* ---------- RSVP ---------- */
window.OVF = {
  async saveRSVP(d) {
    if (!fb) return 'preview';
    const u = await guest();
    await fb.addDoc(fb.collection(fb.db, 'rsvps'), { ...d, uid: u.uid, createdAt: fb.serverTimestamp() });
    notifyRSVP(d); // 저장이 끝난 뒤 메일 알림(실패해도 신청은 이미 저장됨)
    return 'ok';
  },
};

/* ---------- 사진 압축 (긴 변 1280px, 약 600KB 이하) ---------- */
function compress(file) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      let max = 1280, q = 0.82, out = '';
      for (let i = 0; i < 6; i++) {
        const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas');
        c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        out = c.toDataURL('image/jpeg', q);
        if (out.length < 800000) break;
        max = Math.round(max * 0.85); q = Math.max(0.6, q - 0.06);
      }
      URL.revokeObjectURL(img.src);
      out.length < 900000 ? res(out) : rej(new Error('too big'));
    };
    img.onerror = () => rej(new Error('not image'));
    img.src = URL.createObjectURL(file);
  });
}

/* ---------- MOMENTS ---------- */
const previewList = [];
let picked = null;

$('mo-open').onclick = () => { const f = $('mo-form'); f.hidden = !f.hidden; if (!f.hidden) f.scrollIntoView({ behavior: 'smooth' }); };
$('mo-file').onchange = async e => {
  $('mo-err').textContent = ''; picked = null; $('mo-prev').hidden = true;
  const f = e.target.files[0]; if (!f) return;
  try { picked = await compress(f); $('mo-prev').src = picked; $('mo-prev').hidden = false; }
  catch { $('mo-err').textContent = '사진을 읽지 못했어요. 다른 사진을 골라 주세요.'; }
};
$('mo-send').onclick = async () => {
  if (!picked) { $('mo-err').textContent = '사진을 먼저 골라 주세요.'; return; }
  const btn = $('mo-send'); btn.disabled = true;
  const data = { name: $('mo-name').value.trim().slice(0, 30), caption: $('mo-cap').value.trim().slice(0, 80), img: picked };
  try {
    if (fb) {
      const u = await guest();
      await fb.addDoc(fb.collection(fb.db, 'moments'), { ...data, status: 'approved', uid: u.uid, createdAt: fb.serverTimestamp() });
      toast('올렸어요! MOMENTS에 바로 보여요.'); loadMoments();
    } else {
      previewList.unshift(data); renderGrid(previewList);
      toast('미리보기: 저장되지 않고 화면에만 보여요.');
    }
    picked = null; $('mo-file').value = ''; $('mo-name').value = ''; $('mo-cap').value = '';
    $('mo-prev').hidden = true; $('mo-form').hidden = true;
  } catch (e) { console.error(e); $('mo-err').textContent = '보내지 못했어요. 잠시 후 다시 시도해 주세요.'; }
  finally { btn.disabled = false; }
};

function renderGrid(list) {
  $('mo-grid').innerHTML = list.map(m => `<figure><img src="${safeSrc(m.img)}" alt="" loading="lazy"><figcaption>${m.name ? `<b>${esc(m.name)}</b>` : ''}${esc(m.caption)}</figcaption></figure>`).join('');
  $('mo-empty').style.display = list.length ? 'none' : '';
}
async function loadMoments() {
  if (!fb) { renderGrid(previewList); return; }
  try {
    const snap = await fb.getDocs(fb.query(fb.collection(fb.db, 'moments'), fb.where('status', '==', 'approved')));
    const list = snap.docs.map(d => d.data()).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    renderGrid(list);
  } catch (e) { console.error(e); }
}

/* ---------- ADMIN (#admin) ---------- */
async function renderAdmin() {
  const box = $('adm');
  if (!fb) { box.innerHTML = '<p class="note">미리보기 모드에서는 관리자 화면을 쓸 수 없어요. Firebase 설정을 넣고 배포한 뒤 사용하세요.</p>'; return; }
  const u = fb.auth.currentUser;
  if (!u || u.isAnonymous) {
    box.innerHTML = '<p style="font-size:14px;line-height:1.7">승인 권한이 있는 구글 계정으로 로그인하세요.</p><p style="margin-top:14px"><button class="btn pri" id="adm-in">Google로 로그인</button></p>';
    $('adm-in').onclick = async () => {
      try { await fb.signInWithPopup(fb.auth, new fb.GoogleAuthProvider()); renderAdmin(); }
      catch (e) { console.error(e); toast('로그인하지 못했어요. 사파리·크롬에서 열어 주세요.'); }
    };
    return;
  }
  box.innerHTML = `<p style="font-size:13px;color:#666">${esc(u.email)} <button class="btn" id="adm-out" style="padding:4px 8px;font-size:12px;margin-left:6px">로그아웃</button></p>
    <h3>PHOTOS</h3><div id="adm-pend">불러오는 중…</div>
    <h3>RSVP</h3><div id="adm-rsvp">불러오는 중…</div>`;
  $('adm-out').onclick = async () => { await fb.signOut(fb.auth); renderAdmin(); };

  // 사진은 올리면 바로 공개(승인 없음). 관리자는 여기서 지울 수 있고, 예전 '대기' 사진은 공개하거나 지움.
  const loadPhotos = async () => {
    const all = await fb.getDocs(fb.collection(fb.db, 'moments'));
    const docs = all.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    const pend = docs.filter(m => m.status !== 'approved'), live = docs.filter(m => m.status === 'approved');
    const card = (m, wait) => `<div class="pend" data-id="${esc(m.id)}"><img src="${safeSrc(m.img)}" alt=""><div class="meta"><b>${esc(m.name || '이름 없음')}</b><br>${esc(m.caption)}</div><div class="act">${wait ? '<button class="btn pri" data-a="ok">공개</button>' : ''}<button class="btn del" data-a="del">삭제</button></div></div>`;
    $('adm-pend').innerHTML =
      (pend.length ? `<p class="note">대기 중 ${pend.length}장 (예전 방식으로 올라온 사진)</p><p style="margin:8px 0 12px"><button class="btn pri" id="adm-all">대기 ${pend.length}장 모두 공개</button></p>${pend.map(m => card(m, true)).join('')}` : '') +
      `<p class="note" style="margin-top:${pend.length ? 22 : 0}px">공개 중 ${live.length}장</p>${live.map(m => card(m, false)).join('') || ''}`;
    const all_ = $('adm-all');
    if (all_) all_.onclick = async () => {
      all_.disabled = true; all_.textContent = '공개하는 중…';
      try { for (const m of pend) await fb.updateDoc(fb.doc(fb.db, 'moments', m.id), { status: 'approved' }); toast(pend.length + '장 공개했어요'); }
      catch (err) { console.error(err); toast('일부만 공개됐어요. 다시 눌러 주세요.'); }
      loadPhotos(); loadMoments();
    };
  };
  try {
    await loadPhotos();
    $('adm-pend').onclick = async e => {
      const b = e.target.closest('button[data-a]'); if (!b) return;
      const card = b.closest('.pend'); const ref = fb.doc(fb.db, 'moments', card.dataset.id);
      if (b.dataset.a === 'del' && b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = '정말 삭제?'; setTimeout(() => { b.dataset.sure = ''; b.textContent = '삭제'; }, 3000); return; }
      try {
        if (b.dataset.a === 'ok') await fb.updateDoc(ref, { status: 'approved' }); else await fb.deleteDoc(ref);
        toast(b.dataset.a === 'ok' ? '공개했어요' : '삭제했어요'); loadPhotos(); loadMoments();
      } catch (err) { console.error(err); toast('권한이 없거나 실패했어요'); }
    };
  } catch (e) { console.error(e); $('adm-pend').innerHTML = '<p class="note">권한이 없는 계정이에요. 규칙에 등록된 관리자 이메일인지 확인하세요.</p>'; return; }

  try {
    const rs = await fb.getDocs(fb.collection(fb.db, 'rsvps'));
    const rows = rs.docs.map(d => d.data()).sort((a, b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0));
    const by = {}; let total = 0;
    const byT = {}; const byH = {}; const lab = t => t.replace(':00', '시'); const tm = r => (r.times || []).map(lab).join(', ');
    rows.forEach(r => { by[r.date] = (by[r.date] || 0) + (r.guests || 1); total += r.guests || 1;
      (r.host || []).forEach(h => { byH[h] = (byH[h] || 0) + (r.guests || 1); });
      (r.times || []).forEach(t => { const k = lab(t); byT[k] = (byT[k] || 0) + (r.guests || 1); }); });
    const slotSum = Object.keys(byT).sort((a, b) => a[0].localeCompare(b[0]) || parseInt(a.slice(2)) - parseInt(b.slice(2)));
    $('adm-rsvp').innerHTML = `<div class="sum"><span>총 ${rows.length}건 · ${total}명</span>${Object.entries(by).map(([k, v]) => `<span>${esc(k)} ${v}명</span>`).join('')}</div>
      ${slotSum.length ? `<div class="sum" style="margin-top:-4px"><span>시간대별</span>${slotSum.map(k => `<span>${esc(k)} ${byT[k]}명</span>`).join('')}</div>` : ''}
      ${Object.keys(byH).length ? `<div class="sum" style="margin-top:-4px"><span>작가별</span>${Object.entries(byH).map(([k, v]) => `<span>${esc(k)} ${v}명</span>`).join('')}</div>` : ''}
      <button class="btn" id="adm-csv" style="margin-bottom:10px">명단 복사 (엑셀 붙여넣기용)</button>
      <table class="rtable"><tr><th>이름</th><th>날짜</th><th>시간</th><th>소개</th><th>인원</th><th>연락처</th></tr>${rows.map(r => `<tr><td>${esc(r.name)}${r.msg ? `<br><span style="color:#888">${esc(r.msg)}</span>` : ''}</td><td>${esc(r.date)}</td><td>${esc(tm(r))}</td><td>${esc((r.host || []).join(', '))}</td><td>${r.guests}</td><td>${esc(r.phone)}</td></tr>`).join('')}</table>`;
    $('adm-csv').onclick = async () => {
      const tsv = ['이름\t날짜\t시간\t소개 작가\t인원\t연락처\t메시지', ...rows.map(r => [r.name, r.date, tm(r), (r.host || []).join(', '), r.guests, r.phone, (r.msg || '').replace(/\s+/g, ' ')].join('\t'))].join('\n');
      try { await navigator.clipboard.writeText(tsv); toast('복사했어요. 엑셀·시트에 붙여넣으세요.'); } catch { toast('복사하지 못했어요'); }
    };
  } catch (e) { console.error(e); $('adm-rsvp').innerHTML = '<p class="note">RSVP를 불러오지 못했어요.</p>'; }
}

window.addEventListener('page', e => {
  if (e.detail === 'moments') loadMoments();
  if (e.detail === 'admin') renderAdmin();
});
const cur = location.hash.slice(1);
if (cur === 'moments') loadMoments();
if (cur === 'admin') renderAdmin();
