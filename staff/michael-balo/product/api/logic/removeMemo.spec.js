import { expect } from 'chai'
import { logic } from './index.js'
import mongoose from 'mongoose'
import { User, Memo } from '../data/index.js'

describe('removeMemo', () => {
    before(() => {
        return mongoose.connect('mongodb://127.0.0.1:27017/test')
    })

    beforeEach(() => {
        return User.deleteMany({})
            .then(() => {
                return Memo.deleteMany({})
            })
    })

    it('should remove a memo of an existing user', () => {
        const name = 'John Doe'
        const email = 'john.doe@example.com'
        const username = 'johndoe'
        const password = 'password123'
        const passwordRepeat = 'password123'

        const subject = 'My first memo'
        const body = 'This is my first memo'

        return logic.registerUser(name, email, username, password, passwordRepeat)
            .then(() => {
                return User.findOne({ email: email })
                    .then(user => {
                        return logic.addMemo(user._id.toString(), subject, body)
                            .then(() => {
                                return Memo.findOne({ user: user._id })
                                    .then(memo => {
                                        return logic.removeMemo(user._id.toString(), memo._id.toString())
                                            .then(() => {
                                                return Memo.findById(memo._id)
                                                    .then(result => {
                                                        expect(result).to.equal(null)
                                                    })
                                            })
                                    })
                            })
                    })
            })
    })

    it('should fail if userId is empty', () => {
        try {
            logic.removeMemo('', 'someMemoId')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected removeMemo to fail')
    })

    it('should fail if user does not exist', () => {
        const userId = new mongoose.Types.ObjectId().toString()
        const memoId = new mongoose.Types.ObjectId().toString()

        return logic.removeMemo(userId, memoId)
            .then(() => {
                throw new Error('Expected removeMemo to fail')
            })
            .catch(error => {
                expect(error).to.have.property('name', 'NotFoundError')
            })
    })

    after(() => {
        return mongoose.disconnect()
    })
})
