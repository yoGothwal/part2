const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
const User = require('../models/user')
const loginRouter = require('express').Router()
loginRouter.post('/', async (req, res) => {
    const user = await User.findOne({ username: req.body.username })
    const isPasswordCorrect = user === null ? false : await bcrypt.compare(req.body.password, user.passwordHash)
    if (!(isPasswordCorrect && user)) {
        return res.status(401).json({ error: "Password or username is incorrect" })
    }
    const userForToken = {
        username: user.username,
        id: user.id
    }
    const token = jwt.sign(userForToken, process.env.SECRET)
    res.status(200).send({ token, username: user.username, name: user.name })
})
module.exports = loginRouter