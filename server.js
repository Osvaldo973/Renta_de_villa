const express = require('express');
const multer = require('multer');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
// Serve static files from the root directory so index.html works
app.use(express.static(__dirname));

const DATA_FILE = path.join(__dirname, 'data', 'gallery.json');

// Ensure data file exists
if (!fs.existsSync(path.join(__dirname, 'data'))) {
    fs.mkdirSync(path.join(__dirname, 'data'));
}
if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
}

// Multer setup for image uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, 'img'));
    },
    filename: function (req, file, cb) {
        // Find next ID
        const images = JSON.parse(fs.readFileSync(DATA_FILE));
        const maxId = images.reduce((max, img) => Math.max(max, img.id), 0);
        const nextId = maxId + 1;
        // Keep original extension
        const ext = path.extname(file.originalname);
        cb(null, `${nextId}${ext}`);
    }
});
const upload = multer({ storage: storage });

// API Routes
app.get('/api/images', (req, res) => {
    try {
        const data = fs.readFileSync(DATA_FILE);
        res.json(JSON.parse(data));
    } catch (error) {
        res.status(500).json({ error: "Error reading data" });
    }
});

app.post('/api/images/update', (req, res) => {
    try {
        const { images } = req.body;
        fs.writeFileSync(DATA_FILE, JSON.stringify(images, null, 2));
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: "Error saving data" });
    }
});

app.post('/api/images/upload', upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: "No image provided" });
    }
    try {
        const images = JSON.parse(fs.readFileSync(DATA_FILE));
        const newImage = {
            id: parseInt(path.basename(req.file.filename, path.extname(req.file.filename))),
            filename: req.file.filename,
            visible: true,
            order: images.length + 1,
            alt: req.body.alt || "Nueva Imagen"
        };
        images.push(newImage);
        fs.writeFileSync(DATA_FILE, JSON.stringify(images, null, 2));
        res.json({ success: true, image: newImage });
    } catch (error) {
        res.status(500).json({ error: "Error processing upload" });
    }
});

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    // Simple hardcoded login for demo purposes
    if (username === 'admin' && password === 'admin123') {
        res.json({ success: true, token: 'fake-jwt-token-123' });
    } else {
        res.status(401).json({ success: false, error: 'Credenciales inválidas' });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor iniciado en http://localhost:${PORT}`);
});
