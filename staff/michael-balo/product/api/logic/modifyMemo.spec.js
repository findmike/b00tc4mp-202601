import { expect } from 'chai'
import { logic } from './index.js'
import mongoose from 'mongoose'
import { User, Memo } from '../data/index.js'

describe('modifyMemo', () => {
    before(() => {
        return mongoose.connect('mongodb://127.0.0.1:27017/test')
    })

    beforeEach(() => {
        return User.deleteMany({})
            .then(() => {
                return Memo.deleteMany({})
            })
    })

    it('should modify a memo of an existing user', () => {
        const name = 'John Doe'
        const email = 'john.doe@example.com'
        const username = 'johndoe'
        const password = 'password123'
        const passwordRepeat = 'password123'

        const subject = 'My first memo'
        const body = 'This is my first memo'

        const newSubject = 'Updated memo subject'
        const newBody = 'This is the updated memo content'

        return logic.registerUser(name, email, username, password, passwordRepeat)
            .then(() => {
                return User.findOne({ email: email })
                    .then(user => {
                        return logic.addMemo(user._id.toString(), subject, body)
                            .then(() => {
                                return Memo.findOne({ user: user._id })
                                    .then(memo => {
                                        return logic.modifyMemo(user._id.toString(), memo._id.toString(), newSubject, newBody)
                                            .then(() => {
                                                return Memo.findById(memo._id)
                                                    .then(result => {
                                                        expect(result).to.exist
                                                        expect(result.subject).to.equal(newSubject)
                                                        expect(result.body).to.equal(newBody)
                                                        expect(result.user.toString()).to.equal(user._id.toString())
                                                    })
                                            })
                                    })
                            })
                    })
            })
    })

    it('should fail if userId is empty', () => {
        try {
            logic.modifyMemo('', 'someMemoId', 'Subject', 'Body')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected modifyMemo to fail')
    })

    it('should fail if memoId is empty', () => {
        try {
            logic.modifyMemo('someUserId', '', 'Subject', 'Body')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected modifyMemo to fail')
    })

    it('should fail if subject is empty', () => {
        try {
            logic.modifyMemo('someUserId', 'someMemoId', '', 'Body')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected modifyMemo to fail')
    })

    it('should fail if body is empty', () => {
        try {
            logic.modifyMemo('someUserId', 'someMemoId', 'Subject', '')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected modifyMemo to fail')
    })

    it('should fail if user does not exist', () => {
        const userId = new mongoose.Types.ObjectId().toString()
        const memoId = new mongoose.Types.ObjectId().toString()

        return logic.modifyMemo(userId, memoId, 'Subject', 'Body')
            .then(() => {
                throw new Error('Expected modifyMemo to fail')
            })
            .catch(error => {
                expect(error).to.have.property('name', 'NotFoundError')
            })
    })

    after(() => {
        return mongoose.disconnect()
    })
})