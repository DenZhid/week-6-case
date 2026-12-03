export default (express, bodyParser, createReadStream, crypto, http) => {
  const app = express();

  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,OPTIONS,DELETE');
    res.setHeader('Access-Control-Allow-Headers', 'Access-Control-Allow-Headers, Content-Type, x-author, ngrok-skip-browser-warning');
    next();
  });

  app.use(bodyParser.urlencoded({ extended: true }));

  app.use((req, res, next) => {
    const queryIndex = req.url.indexOf('?');
    const path = queryIndex === -1 ? req.url : req.url.slice(0, queryIndex);
    const search = queryIndex === -1 ? '' : req.url.slice(queryIndex);
    if (path.endsWith('/')) {
      next();
    } else {
      res.redirect(301, `${path}/${search}`);
    }
  });

  app.get('/login/', (req, res) => {
    res.type('text/plain');
    res.send('den_zhid');
  });

  app.get('/code/', (req, res) => {
    const stream = createReadStream(import.meta.url.substring(7));
    stream.on('error', () => {
      if (!res.headersSent) {
        res.status(500).end();
      }
    });
    stream.pipe(res);
  });

  app.get('/sha1/:input/', (req, res) => {
    res.type('text/plain');
    res.send(crypto.createHash('sha1').update(req.params.input).digest('hex'));
  });

  const handleReq = (req, res) => {
    const addr = req.query.addr || (req.body && req.body.addr);
    const remote = http.get(addr, (response) => {
      res.type('text/plain');
      response.pipe(res);
    });
    remote.on('error', () => {
      if (!res.headersSent) {
        res.status(500).end();
      }
    });
  };

  app.get('/req/', handleReq);
  app.post('/req/', handleReq);

  app.all('*', (req, res) => {
    res.type('text/plain');
    res.send('den_zhid');
  });

  return app;
};
