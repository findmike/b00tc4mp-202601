import { expect } from 'chai'
import { logic } from './index.js'
import mongoose from 'mongoose'
import { User, Memo } from '../data/index.js'

describe('addMemo', () => {
    before(() => {
        return mongoose.connect('mongodb://127.0.0.1:27017/test')
    })

    beforeEach(() => {
        return User.deleteMany({})
            .then(() => {
                return Memo.deleteMany({})
            })
    })

    it('should add a memo for an existing user', () => {
        const name = 'John Doe'
        const email = 'john.doe@example.com'
        const username = 'johndoe'
        const password = 'password123'
        const passwordRepeat = 'password123'
        const subject = 'My first memo'
        const body = 'This is the content of my first memo'

        return logic.registerUser(name, email, username, password, passwordRepeat)
            .then(() => {
                return User.findOne({ email: email })
                    .then(user => {
                        return logic.addMemo(user._id.toString(), subject, body)
                            .then(() => {
                                return Memo.findOne({ user: user._id })
                                    .then(memo => {
                                        expect(memo).to.exist
                                        expect(memo.subject).to.equal(subject)
                                        expect(memo.body).to.equal(body)
                                        expect(memo.user.toString()).to.equal(user._id.toString())
                                    })
                            })
                    })
            })
    })

    it('should fail if userId is empty', () => {
        try {
            logic.addMemo('', 'My first memo', 'Memo content')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected addMemo to fail')
    })

    it('should fail if subject is empty', () => {
        try {
            logic.addMemo('123456789', '', 'Memo content')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected addMemo to fail')
    })

    it('should fail if body is empty', () => {
        try {
            logic.addMemo('123456789', 'My first memo', '')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected addMemo to fail')
    })

    after(() => {
        return mongoose.disconnect()
    })
})