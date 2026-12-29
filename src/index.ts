import express from 'express';

const app = express();
const PORT = 3000;

app.get('/chai', (req, res) => {
  res.json({ chai: 'garam' });
});

app.listen(PORT, () => {
  console.log(`server is connected on ${PORT}`);
});
