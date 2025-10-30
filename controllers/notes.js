const notesRouter = require('express').Router()
const Note = require('../models/note')
const User = require('../models/user')

const jwt = require('jsonwebtoken')

const extractToken = req => {
    const auth = req.get('authorization')
    if (auth && auth.startsWith('Bearer ')) {
        return auth.replace('Bearer ', '')
    }
    return null
}
notesRouter.get('/', async (req, res, next) => {
    try {
        const notes = await Note.find({})
        res.json(notes)
    } catch (error) {
        next
    }
})
notesRouter.get('/:id', async (req, res, next) => {
    const id = req.params.id
    try {
        const note = await Note.findById(id)
        if (!note) {
            return res.status(404).json({ error: 'didnt find any note with this id' }).end()
        }
        res.json(note)
    } catch (error) {
        next(error)
    }
})

notesRouter.post('/', async (req, res, next) => {
    const token = extractToken(req)
    const decodedToken = jwt.verify(token, process.env.SECRET)
    if (!decodedToken.id) {
        return res.status(401).json({ error: "invalid token" })
    }
    const user = await User.findById(decodedToken.id)
    const note = req.body

    if (!user) {
        return res.status(404).json({ error: "No user found" })
    }
    if (!note.content) {
        return res.status(400).json({ error: 'content missing' })
    }
    try {
        const noteToAdd = new Note({
            content: note.content, important: note.important || false, user: user._id
        })
        const savedNote = await noteToAdd.save()
        user.notes = user.notes.concat(savedNote.id)
        await user.save()
        res.json(savedNote)
    } catch (error) {
        next(error)
    }

})
notesRouter.put('/:id', async (req, res, next) => {
    if (!req.body) {
        return res.status(404).json({ error: 'req.body missing' })
    }
    const { content, important } = req.body

    try {
        const note = await Note.findById(req.params.id)
        if (!note) {
            return res.status(404).send({ error: 'note not found' })
        }
        note.content = content
        note.important = important
        const result = await note.save()
        res.json(result)
    } catch (error) {
        next(error)
    }
})
notesRouter.delete('/:id', async (req, res, next) => {
    const token = extractToken(req)
    const decodedToken = jwt.verify(token, process.env.SECRET)
    if (!decodedToken.id) {
        res.status(401).json({ error: 'invalid token' })
    }
    const user = await User.findById(decodedToken.id)
    if (!user) {
        return res.status(404).json({ error: "No user found" })
    }
    try {
        const id = req.params.id
        await Note.findByIdAndDelete(id)
        user.notes = user.notes.filter(n => n.id !== id.toString())
        await user.save()
        res.status(204).end()
    } catch (error) {
        next(error)
    }
})
module.exports = notesRouter
