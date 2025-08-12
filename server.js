const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_PATH = path.join(__dirname, 'data', 'vehicles.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

async function readVehicles() {
  const content = await fs.readFile(DATA_PATH, 'utf8');
  return JSON.parse(content || '[]');
}

async function writeVehicles(arr) {
  await fs.writeFile(DATA_PATH, JSON.stringify(arr, null, 2), 'utf8');
}


app.get('/api/vehicles', async (req, res) => {
  try {
    const vehicles = await readVehicles();
    res.json(vehicles);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to read vehicles' });
  }
});

app.get('/api/vehicles/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const vehicles = await readVehicles();
    const vehicle = vehicles.find(v => v.id === id);
    if (!vehicle) return res.status(404).json({ error: 'Not found' });
    res.json(vehicle);
  } catch (err) {
    res.status(500).json({ error: 'Failed' });
  }
});

app.post('/api/vehicles', async (req, res) => {
  try {
    const payload = req.body;
    const vehicles = await readVehicles();
    const newId = vehicles.length ? Math.max(...vehicles.map(v=>v.id)) + 1 : 1;
    const newVehicle = { id: newId, ...payload };
    vehicles.push(newVehicle);
    await writeVehicles(vehicles);
    res.status(201).json(newVehicle);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create' });
  }
});

app.put('/api/vehicles/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const vehicles = await readVehicles();
    const idx = vehicles.findIndex(v => v.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    vehicles[idx] = { ...vehicles[idx], ...req.body, id };
    await writeVehicles(vehicles);
    res.json(vehicles[idx]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update' });
  }
});

app.delete('/api/vehicles/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    let vehicles = await readVehicles();
    const exists = vehicles.some(v => v.id === id);
    if (!exists) return res.status(404).json({ error: 'Not found' });
    vehicles = vehicles.filter(v => v.id !== id);
    await writeVehicles(vehicles);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete' });
  }
});


app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));