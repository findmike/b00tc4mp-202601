import { expect } from 'chai'
import { logic } from './index.js'
import mongoose from 'mongoose'
import { User, Memo } from '../data/index.js'
import { ValidationError } from '../errors.js'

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
        expect(() => logic.addMemo('', 'My first memo', 'Memo content')).to.throw(ValidationError, 'userId is empty')
    })

    it('should fail if subject is empty', () => {
        expect(() => logic.addMemo('123456789', '', 'Memo content')).to.throw(ValidationError, 'subject is empty')
    })

    it('should fail if body is empty', () => {
        expect(() => logic.addMemo('123456789', 'My first memo', '')).to.throw(ValidationError, 'body is empty')
    })

    after(() => {
        return mongoose.disconnect()
    })
})