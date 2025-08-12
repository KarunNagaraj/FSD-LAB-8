const listEl = document.getElementById('vehicles');
const form = document.getElementById('vehicleForm');

async function fetchVehicles() {
  const res = await fetch('/api/vehicles');
  const arr = await res.json();
  render(arr);
}

function render(arr) {
  listEl.innerHTML = '';
  arr.forEach(v => {
    const div = document.createElement('div');
    div.className = 'bg-gray-600 p-4 rounded shadow flex justify-between items-center border border-gray-500';
    div.innerHTML = `
      <div>
        <div class="font-semibold text-lg flex items-center gap-2 text-gray-100">
          ${v.make} ${v.model} <span class="text-gray-300">(${v.year})</span>
          ${v.is_sold ? '<span class="ml-2 px-2 py-0.5 rounded bg-green-600/20 text-green-200 text-xs font-medium">SOLD</span>' : ''}
        </div>
        <div class="text-sm text-gray-200 mt-1">Price: <span class="font-semibold text-blue-200">₹${v.price.toLocaleString()}</span> &bull; Service due: <span class="text-gray-100">${v.service_due_km || '-'} km</span></div>
      </div>
      <div class="flex gap-2">
        <button class="edit btn px-3 py-1 rounded border border-blue-400 text-blue-200 hover:bg-blue-700/30 transition" data-id="${v.id}">Edit</button>
        <button class="del btn px-3 py-1 rounded border border-red-400 text-red-200 hover:bg-red-700/30 transition" data-id="${v.id}">Delete</button>
      </div>
    `;
    listEl.appendChild(div);
  });

  document.querySelectorAll('.del').forEach(b => b.addEventListener('click', async e => {
    const id = e.target.dataset.id;
    await fetch(`/api/vehicles/${id}`, { method: 'DELETE' });
    fetchVehicles();
  }));

  document.querySelectorAll('.edit').forEach(b => b.addEventListener('click', async e => {
    const id = e.target.dataset.id;
    const res = await fetch(`/api/vehicles/${id}`);
    const data = await res.json();
   
    form.make.value = data.make || '';
    form.model.value = data.model || '';
    form.year.value = data.year || '';
    form.price.value = data.price || '';
    form.service_due_km.value = data.service_due_km || '';
    form.is_sold.checked = data.is_sold || false;

    form.dataset.editId = id;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }));
}

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const data = {
    make: form.make.value,
    model: form.model.value,
    year: Number(form.year.value),
    price: Number(form.price.value),
    service_due_km: Number(form.service_due_km.value) || 0,
    is_sold: form.is_sold.checked || false
  };

  if (form.dataset.editId) {
    const id = form.dataset.editId;
    await fetch(`/api/vehicles/${id}`, { method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data) });
    delete form.dataset.editId;
  } else {
    await fetch('/api/vehicles', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data) });
  }

  form.reset();
  fetchVehicles();
});


fetchVehicles();