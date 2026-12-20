
async function sha256(s){
  const buf = new TextEncoder().encode(s.trim());
  const d = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(d)).map(b=>b.toString(16).padStart(2,'0')).join('');
}
async function checkFlag(ev){
  ev.preventDefault();
  const f = ev.target;
  const val = f.flag.value;
  const want = f.getAttribute('data-flag');
  const out = f.querySelector('[data-result]');
  const got = await sha256(val);
  if (got === want){
    out.innerHTML = '<span style="color:#4ec97a">صح ✅ التحدي اتحل.</span>';
    const key = 'kod-solved-' + want.slice(0,8);
    localStorage.setItem(key, '1');
  } else {
    out.innerHTML = '<span style="color:#ff6b6b">مش صح. جرّب تاني.</span>';
  }
  return false;
}
