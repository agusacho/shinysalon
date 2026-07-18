let allServices = [];
let activeCat = 'hair';

function rupiah(n){
  return 'Rp ' + Number(n).toLocaleString('id-ID');
}

function renderPriceGrid(){
  const grid = document.getElementById('priceGrid');
  const items = allServices.filter(s => s.category === activeCat);
  if(items.length === 0){
    grid.innerHTML = `<div class="price-card"><span class="pname">Belum ada layanan di kategori ini.</span></div>`;
    return;
  }
  grid.innerHTML = items.map(s => `
    <div class="price-card">
      <span class="pname">${s.name}</span>
      <span class="pval">${s.price_label}</span>
    </div>
  `).join('');
}

function fillServiceSelect(){
  const select = document.getElementById('fService');
  if(allServices.length === 0){
    select.innerHTML = `<option value="">Belum ada layanan tersedia</option>`;
    return;
  }
  const groups = {hair:'Hair Services', keratin:'Keratin Treatment', colouring:'Colouring'};
  let html = '<option value="">Pilih layanan…</option>';
  Object.keys(groups).forEach(cat=>{
    const items = allServices.filter(s=>s.category===cat);
    if(items.length===0) return;
    html += `<optgroup label="${groups[cat]}">`;
    items.forEach(s=>{
      html += `<option value="${s.id}" data-name="${s.name}">${s.name} — ${s.price_label}</option>`;
    });
    html += `</optgroup>`;
  });
  select.innerHTML = html;
}

async function loadServices(){
  const { data, error } = await supabaseClient
    .from('services')
    .select('*')
    .eq('active', true)
    .order('display_order', { ascending: true });

  if(error){
    console.error(error);
    document.getElementById('priceGrid').innerHTML =
      `<div class="price-card"><span class="pname">Gagal memuat daftar harga. Coba refresh halaman.</span></div>`;
    return;
  }
  allServices = data || [];
  renderPriceGrid();
  fillServiceSelect();
}

document.getElementById('priceTabs').addEventListener('click', (e)=>{
  const tab = e.target.closest('.price-tab');
  if(!tab) return;
  document.querySelectorAll('.price-tab').forEach(t=>t.classList.remove('active'));
  tab.classList.add('active');
  activeCat = tab.dataset.cat;
  renderPriceGrid();
});

function showToast(msg){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(()=> t.classList.remove('show'), 2200);
}

document.getElementById('bookingForm').addEventListener('submit', async (e)=>{
  e.preventDefault();
  const msgEl = document.getElementById('formMsg');
  msgEl.className = 'form-msg';
  msgEl.textContent = '';

  const serviceSelect = document.getElementById('fService');
  const serviceId = serviceSelect.value;
  const serviceName = serviceSelect.options[serviceSelect.selectedIndex]?.dataset.name || serviceSelect.options[serviceSelect.selectedIndex]?.text;

  const payload = {
    customer_name: document.getElementById('fName').value.trim(),
    phone: document.getElementById('fPhone').value.trim(),
    service_id: serviceId || null,
    service_name: serviceName || '(tidak dipilih)',
    preferred_date: document.getElementById('fDate').value,
    preferred_time: document.getElementById('fTime').value,
    notes: document.getElementById('fNotes').value.trim() || null,
  };

  if(!payload.customer_name || !payload.phone || !payload.preferred_date || !payload.preferred_time){
    msgEl.textContent = 'Mohon lengkapi nama, no. WA, tanggal, dan jam.';
    msgEl.className = 'form-msg error';
    return;
  }

  const submitBtn = e.target.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Mengirim…';

  const { error } = await supabaseClient.from('bookings').insert(payload);

  submitBtn.disabled = false;
  submitBtn.textContent = 'Kirim Booking';

  if(error){
    console.error(error);
    msgEl.textContent = 'Gagal mengirim booking. Coba lagi atau chat WA kami langsung.';
    msgEl.className = 'form-msg error';
    return;
  }

  msgEl.textContent = 'Booking terkirim! Kami akan konfirmasi jadwal via WhatsApp.';
  msgEl.className = 'form-msg success';
  e.target.reset();
  showToast('Booking berhasil dikirim ✓');
});

loadServices();
