import express from 'express';
import bodyParser from 'body-parser';

const app = express();

app.use(bodyParser.json());

const notes = [ 
    {id : 1, text : 'Buy milk'},
    {id : 2, text : 'learn nod1e:http'}
];

let nextId = 3;

function logger(req, res, next){
    console.log(req.method, req.url);
    next();
}

function auth(req, res, next){
    const key = req.headers['qr'];

    if(!key || key !== 'chlp'){
        return res.status(401).send('You are not allowed to enter');
    }

    next();
}

app.use(logger);

//Home Page
app.get('/', (req, res) => {
    res.send(`
        <h1>Notes API</h1>
    <ul>
      <li>GET /health</li>
      <li>GET /api/notes</li>
      <li>GET /api/notes/:id</li>
      <li>POST /api/notes</li>
      <li>DELETE /api/notes/:id</li>
    </ul>`);
});


app.get('/health', (req, res) => {
    const body = {
        status: 'ok',
        uptime : process.uptime()
    };

    res.status(200).json(body);
})


app.get('/api/notes', (req, res) => {
    res.status(200).json(notes);
});


app.get('/api/notes/:id', (req, res) => {
    const id = Number(req.params.id);

    const index = notes.findIndex((n) => n.id === id);

    if(index === -1){
        return res.status(404).send('Note not found');
    }

    res.status(200).json(notes[index]);
});

app.post('/api/notes', (req, res) => {
    const body = req.body;
    const text = body?.text;

    if (typeof text !== 'string' || text.trim() === '') {
        return res.status(400).send('Field text is required');
    }
    const note = {
        id: nextId++,
        text : text.trim()
    };

    notes.push(note);
    res.status(201).json(note);
});

app.delete('/api/notes/:id', (req, res) => {
    const id = Number(req.params.id);
    const index = notes.findIndex((n) => n.id === id);

    if(index === -1){
        return res.status(404).send('Note not found');
    }

    const [deleted] = notes.splice(index, 1);
    res.status(200).json(deleted);

});

app.get('/protected-event', auth, (req, res) => {
  res.send('Welcome to our event');
});

app.listen(3001, () => {
  console.log('server is running at http://localhost:3001');
});