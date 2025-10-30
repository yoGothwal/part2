const mongoose = require('mongoose')
const app = require('../app')
const { after, test, beforeEach, describe } = require('node:test')
const assert = require('node:assert')
const supertest = require('supertest')
const api = supertest(app)
const Note = require('../models/note')
const helper = require('../test/test_helper')
const User = require('../models/user')
const bcrypt = require('bcrypt')

describe('when there are users in db initially', () => {
    beforeEach(async () => {
        await User.deleteMany({})
        const passwordHash = await bcrypt.hash('112255', 10)
        const user = new User({
            username: "yogiboy",
            name: 'yogendra',
            passwordHash
        })
        await user.save()
    })
    test('a user can be added successfully', async () => {
        const initialUsers = await helper.usersInDb()
        const userToBeAdded = {
            name: "rohitt",
            password: "223344",
            username: "rohitboy"
        }
        const response = await api
            .post(`/api/users`)
            .send(userToBeAdded)
            .expect(201)
            .expect('Content-Type', /application\/json/)
        console.log('Response status:', response.status)
        console.log('Response body:', response.body)
        const finalUsers = await helper.usersInDb()
        assert.strictEqual(finalUsers.length, initialUsers.length + 1)
        assert.strictEqual(response.body.username, userToBeAdded.username)
    })
})
describe('when there are some notes initially', () => {
    beforeEach(async () => {
        await Note.deleteMany({})
        await Note.insertMany(helper.initialNotes)

        // await Note.deleteMany()
        // const notesArray = helper.initialNotes.map((note => new Note(note)))
        // const promiseArray = notesArray.map(note => note.save())
        // await Promise.all(promiseArray)

        // await Note.deleteMany()
        // let noteObject = new Note(helper.initialNotes[0])
        // await noteObject.save()
        // noteObject = new Note(helper.initialNotes[1])
        // await noteObject.save()
    })
    test('notes returned are in JSON format', async () => {
        await api
            .get('/api/notes')
            .expect(200)
            .expect('Content-type', /application\/json/)

    })
    test('all notes are returned', async () => {
        const response = await helper.notesInDb()
        assert.strictEqual(response.length, helper.initialNotes.length)
    })
    test('notes contain a particular note', async () => {
        const note = helper.initialNotes[0]
        const notes = await helper.notesInDb()
        const contents = notes.map(n => n.content)
        assert(contents.includes(note.content))
    })

    describe('viewing of individual notes', () => {
        test('a valid note can be viewed', async () => {
            const notesAtStart = await helper.notesInDb()
            const note = notesAtStart[0]
            const response = await api.get(`/api/notes/${note.id}`)
                .expect(200)
                .expect('Content-Type', /application\/json/)
            assert.deepStrictEqual(response.body.content, note.content)

        })
        test('viewing a note with non-existent id fails', async () => {
            const nonExistentId = await helper.nonExistentId()
            await api.get(`/api/notes/${nonExistentId}`).expect(404)
        })
        test('viewing a note with invalid id fails', async () => {
            const nonExistentId = "690197116ca9dada16ba91lk"
            await api.get(`/api/notes/${nonExistentId}`).expect(400)
        })
    })
    describe('addition of notes', () => {
        test('a valid note can be added', async () => {
            const noteObject = {
                content: "English is not that easy",
                important: "true"
            }
            const response = await api.post('/api/notes').send(noteObject)
            assert.strictEqual(response.body.content, noteObject.content)
            const notesAtEnd = await helper.notesInDb()
            assert.strictEqual(notesAtEnd.length, helper.initialNotes.length + 1)

        })
        test('a note with invalid data or missing contentfails', async () => {
            const newNote = new Note({ important: true })
            await api.post(`/api/notes/`).send(newNote).expect(400)
            const notesAtEnd = await helper.notesInDb()
            assert.strictEqual(notesAtEnd.length, helper.initialNotes.length)
        })
    })
    describe('deleting a note', () => {
        test('a valid note can be deleted', async () => {
            const notesAtStart = await helper.notesInDb()
            const noteToDelete = notesAtStart[0]
            await api.delete(`/api/notes/${noteToDelete.id}`).expect(204)
            const notesAtEnd = await helper.notesInDb()
            const contents = notesAtEnd.map(item => item.content)
            assert(!contents.includes('HTML is easy'))
            assert.strictEqual(notesAtEnd.length, helper.initialNotes.length - 1)
        })
        test('deleting a non-existent note fails', async () => {
            const nonExistentId = await helper.nonExistentId()
            await api.delete(`/api/notes/${nonExistentId}`).expect(204)
            const notesAtEnd = await helper.notesInDb()

            assert.strictEqual(notesAtEnd.length, helper.initialNotes.length)
        })
    })

    after(async () => {
        await mongoose.connection.close()
    })

})






