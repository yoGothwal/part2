const Note = require("../models/note")
const User = require("../models/user")

const initialNotes = [
    { content: "HTML is easy", important: true },
    { content: "History is boring subject", important: false }
]
const nonExistentId = async () => {
    const note = new Note({ content: "to be removed" })
    await note.save()
    await note.deleteOne()
    return note._id.toString()
}
const notesInDb = async () => {
    const response = await Note.find({})
    return response.map(note => note.toJSON())
}
const usersInDb = async () => {
    const users = await User.find({})
    return users.map(user => user.toJSON())
}
module.exports = { initialNotes, notesInDb, nonExistentId, usersInDb }