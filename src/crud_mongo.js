const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const path = require('path');

const app = express();
const port = 3000;

// Conexión local: 3 Nodos de datos + 1 Árbitro
const url = 'mongodb://localhost:27017,localhost:27018,localhost:27019,localhost:27020/?replicaSet=rs0';
const client = new MongoClient(url);

const dbName = 'mybd';

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));
app.use(express.urlencoded({ extended: true }));

app.get('/', async (req, res) => {
    try {
        const db = client.db(dbName);
        const usuarios = await db.collection('usuarios').find({}).toArray();
        res.render('index', { usuarios });
    } catch (error) {
        console.error("Error al obtener usuarios:", error.message);
        res.render('index', { usuarios: [] });
    }
});

app.post('/agregar', async (req, res) => {
    try {
        const db = client.db(dbName);
        await db.collection('usuarios').insertOne({
            nombre: req.body.nombre,
            email: req.body.email,
            edad: parseInt(req.body.edad, 10) // Aseguramos que la edad se guarde como número
        });
        res.redirect('/');
    } catch (error) {
        console.error("Error al insertar:", error.message);
        res.status(500).send("Error al insertar el usuario.");
    }
});

app.get('/eliminar/:id', async (req, res) => {
    try {
        const db = client.db(dbName);
        await db.collection('usuarios').deleteOne({ _id: new ObjectId(req.params.id) });
        res.redirect('/');
    } catch (error) {
        res.redirect('/');
    }
});

async function run() {
    try {
        await client.connect();
        console.log("✅ Conectado exitosamente al Replica Set");
    } catch (error) {
        console.error("⚠️ Advertencia: No se pudo conectar a MongoDB al iniciar. El servidor seguirá intentándolo.");
    }
    app.listen(port, () => console.log(`🚀 Servidor en http://localhost:${port}`));
}
run();