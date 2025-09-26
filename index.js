const express = require('express')
const app = express()
const cors = require('cors')
require('dotenv').config()

app.use(cors())
app.use(express.static('public'))
app.use(express.urlencoded({ extended: false }))
app.use(express.json())

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
});

const arrayOfUsers = [];
const logs = [];

app.post('/api/users', (req, res) => {
  const { username } = req.body

  const generatedId = crypto.randomUUID();
  const newId = generatedId.split("-").join("");

  const user = { username, _id: newId }

  arrayOfUsers.push(user);

  res.status(200).json(user)
})

app.get('/api/users', (req, res) => {
  res.status(200).json(arrayOfUsers)
})


app.post('/api/users/:_id/exercises', (req, res) => {
  const { description, duration, date } = req.body;
  const { '_id': userId } = req.params;

  const user = arrayOfUsers.find(item => item._id == userId)

  const newDate = !date ? new Date().toDateString() : new Date(date).toDateString();

  logs.push({
    _id: userId,
    description,
    duration: Number(duration),
    date: newDate,
  });

  res.status(200).json({
    username: user?.username,
    description,
    duration: Number(duration),
    date: newDate,
    _id: userId
  });

})

app.get('/api/users/:_id/logs', (req, res) => {
  const { '_id': userId } = req.params;
  const {from, to, limit} = req.query;

  const user = arrayOfUsers.find(item => item._id == userId)

  const userLog = logs
                    .filter(item => item._id == userId)
                    .map(({ _id, ...rest }) => rest)


  res.status(200).json({
    username: user?.username,
    from: from ? new Date(from).toDateString() : undefined,
    to: to ? new Date(to).toDateString() : undefined,
    count: userLog.length,
    _id: userId,
    log: userLog.slice(0, limit)
  })
})



const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
})
