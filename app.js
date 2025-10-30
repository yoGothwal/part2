const express = require('express')
const app = express()
const cors = require('cors')
const logger = require('./utils/logger')
const notesRouter = require('./controllers/notes')
const userRouter = require('./controllers/users')
const middleware = require('./utils/middleware')
const config = require('./utils/config')
//importinng moongoose
const mongoose = require('mongoose')
const loginRouter = require('./controllers/login')
mongoose.set('strictQuery', false)
console.log("Environment: ", process.env.NODE_ENV)
console.log(config.MONGO_URI)
mongoose.connect(config.MONGO_URI)
    .then(result => {
        logger.info('connected to MongoDB')
    })
    .catch(error => {
        logger.info('error connecting to MongoDB:', error.message)
    })

app.use(cors())
app.use(express.json())
app.use(middleware.requestLogger)
app.get('/', (req, res) => {
    res.send('<h1>Hello World</h1>')
})
app.use('/api/login', loginRouter)
app.use('/api/notes', notesRouter)
app.use('/api/users', userRouter)

app.use(middleware.unknownEndpoint)
app.use(middleware.errorHandler)
module.exports = app