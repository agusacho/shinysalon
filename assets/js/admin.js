const CATS = {
  legalitas:{label:'Legalitas & Lokasi', color:'#4A5A6B'},
  renovasi:{label:'Renovasi', color:'#8C6A4E'},
  belanja:{label:'Belanja', color:'#B9975B'},
  marketing:{label:'Marketing', color:'#C87F82'},
  operasional:{label:'Operasional', color:'#4F7E77'},
  evaluasi:{label:'Evaluasi', color:'#6B8F71'},
  milestone:{label:'Milestone', color:'#B9975B'},
};

function showToast(msg){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(()=> t.classList.remove('show'), 2000);
}
function todayISO(){
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

// ---------- AUTH ----------
async function checkSession(){
  const { data } = await supabaseClient.auth.getSession();
  if(data.session){
    showDashboard();
  } else {
    showLogin();
  }
}
function showLogin(){
  document.getElementById('loginView').style.display = 'block';
  document.getElementById('dashView').style.display = 'none';
}
function showDashboard(){
  document.getElementById('loginView').style.display = 'none';
  document.getElementById('dashView').style.display = 'block';
  loadBookings();
  loadServices();
  loadReminders();
}

document.getElementById('loginBtn').addEventListener('click', async ()=>{
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  const msgEl = document.getElementById('loginMsg');
  msgEl.className = 'form-msg';
  if(!email || !password){
    msgEl.textContent = 'Isi email dan password.';
    msgEl.className = 'form-msg error';
    return;
  }
  const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if(error){
    msgEl.textContent = 'Login gagal: ' + error.message;
    msgEl.className = 'form-msg error';
    return;
  }
  showDashboard();
});

document.getElementById('logoutBtn').addEventListener('click', async ()=>{
  await supabaseClient.auth.signOut();
  showLogin();
});

// ---------- TABS ----------
document.querySelectorAll('.admin-tab').forEach(tab=>{
  tab.addEventListener('click', ()=>{
    document.querySelectorAll('.admin-tab').forEach(t=>t.classList.remove('active'));
    document.querySelectorAll('.admin-panel').forEach(p=>p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(tab.dataset.panel).classList.add('active');
  });
});

// ---------- BOOKINGS ----------
async function loadBookings(){
  const { data, error } = await supabaseClient
    .from('bookings')
    .select('*')
    .order('preferred_date', { ascending: true });

  const tbody = document.getElementById('bookingRows');
  if(error){
    tbody.innerHTML = `<tr><td colspan="6">Gagal memuat booking (pastikan sudah login admin).</td></tr>`;
    return;
  }
  if(!data || data.length === 0){
    tbody.innerHTML = `<tr><td colspan="6">Belum ada booking masuk.</td></tr>`;
    updateStats(data || []);
    return;
  }
  tbody.innerHTML = data.map(b => `
    <tr>
      <td>${b.preferred_date} <br><span style="color:var(--ink-soft);font-size:11.5px;">${b.preferred_time}</span></td>
      <td>${b.customer_name}</td>
      <td><a href="https://wa.me/62${b.phone.replace(/^0/,'').replace(/\D/g,'')}" target="_blank">${b.phone}</a></td>
      <td>${b.service_name}</td>
      <td style="max-width:180px;white-space:normal;">${b.notes || '–'}</td>
      <td>
        <select class="status-select" data-id="${b.id}">
          <option value="pending" ${b.status==='pending'?'selected':''}>Pending</option>
          <option value="confirmed" ${b.status==='confirmed'?'selected':''}>Confirmed</option>
          <option value="done" ${b.status==='done'?'selected':''}>Done</option>
          <option value="cancelled" ${b.status==='cancelled'?'selected':''}>Cancelled</option>
        </select>
      </td>
    </tr>
  `).join('');

  document.querySelectorAll('.status-select').forEach(sel=>{
    sel.addEventListener('change', async ()=>{
      const { error } = await supabaseClient.from('bookings').update({ status: sel.value }).eq('id', sel.dataset.id);
      if(error){ showToast('Gagal update status'); return; }
      showToast('Status booking diperbarui');
      loadBookings();
    });
  });

  updateStats(data);
}

function updateStats(bookings){
  const today = todayISO();
  document.getElementById('statTotal').textContent = bookings.length;
  document.getElementById('statPending').textContent = bookings.filter(b=>b.status==='pending').length;
  document.getElementById('statToday').textContent = bookings.filter(b=>b.preferred_date===today).length;
}

// ---------- SERVICES (read-only view) ----------
async function loadServices(){
  const { data, error } = await supabaseClient.from('services').select('*').order('display_order');
  const tbody = document.getElementById('serviceRows');
  if(error || !data){
    tbody.innerHTML = `<tr><td colspan="3">Gagal memuat layanan.</td></tr>`;
    return;
  }
  const catLabel = { hair:'Hair', keratin:'Keratin', colouring:'Colouring' };
  tbody.innerHTML = data.map(s => `
    <tr><td>${catLabel[s.category] || s.category}</td><td>${s.name}</td><td>${s.price_label}</td></tr>
  `).join('');
}

// ---------- REMINDERS ----------
async function loadReminders(){
  const { data, error } = await supabaseClient.from('reminders').select('*').order('reminder_date');
  const list = document.getElementById('remList');
  if(error || !data){
    list.innerHTML = `<p>Gagal memuat reminder.</p>`;
    return;
  }
  const today = todayISO();
  document.getElementById('statRemDone').textContent =
    `${data.filter(r=>r.done).length}/${data.length}`;

  if(data.length === 0){
    list.innerHTML = `<p style="color:var(--ink-soft);font-size:13.5px;">Belum ada reminder.</p>`;
    return;
  }

  list.innerHTML = data.map(r=>{
    const overdue = !r.done && r.reminder_date < today;
    const cls = ['rem-item'];
    if(r.done) cls.push('done');
    else if(r.category==='milestone') cls.push('milestone');
    else if(overdue) cls.push('overdue');
    const cat = CATS[r.category] || CATS.operasional;
    return `
      <div class="${cls.join(' ')}">
        <div class="rem-check ${r.done?'checked':''}" data-id="${r.id}" data-done="${r.done}">${r.done?'✓':''}</div>
        <div style="flex:1;">
          <div class="rem-title">${r.title}</div>
          <div class="rem-meta">${r.reminder_date} · <span style="color:${cat.color};font-weight:700;">${cat.label}</span></div>
        </div>
      </div>
    `;
  }).join('');

  document.querySelectorAll('.rem-check').forEach(chk=>{
    chk.addEventListener('click', async ()=>{
      const newDone = chk.dataset.done !== 'true';
      const { error } = await supabaseClient.from('reminders').update({ done: newDone }).eq('id', chk.dataset.id);
      if(error){ showToast('Gagal update'); return; }
      loadReminders();
    });
  });
}

document.getElementById('addRemBtn').addEventListener('click', async ()=>{
  const title = document.getElementById('remTitle').value.trim();
  const date = document.getElementById('remDate').value;
  if(!title || !date){ showToast('Isi tugas & tanggal dulu'); return; }
  const { error } = await supabaseClient.from('reminders').insert({
    title, reminder_date: date, category: 'operasional', is_seed: false
  });
  if(error){ showToast('Gagal menambah reminder'); return; }
  document.getElementById('remTitle').value = '';
  document.getElementById('remDate').value = '';
  showToast('Reminder ditambahkan');
  loadReminders();
});

checkSession();
