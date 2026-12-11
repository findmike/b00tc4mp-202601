import { expect } from 'chai'
import { logic } from './index.js'
import mongoose from 'mongoose'
import { User } from '../data/index.js'

describe('removeUser', () => {
    before(() => {
        return mongoose.connect('mongodb://127.0.0.1:27017/test')
    })

    beforeEach(() => {
        return User.deleteMany({})
    })

    it('should remove an existing user', () => {
        const name = 'John Doe'
        const email = 'john.doe@example.com'
        const username = 'johndoe'
        const password = 'password123'
        const passwordRepeat = 'password123'

        return logic.registerUser(name, email, username, password, passwordRepeat)
            .then(() => {
                return User.findOne({ email: email })
                    .then(user => {
                        return logic.removeUser(user._id.toString(), password)
                            .then(() => {
                                return User.findById(user._id)
                                    .then(result => {
                                        expect(result).to.equal(null)
                                    })
                            })
                    })
            })
    })

    it('should fail if userId is empty', () => {
        try {
            logic.removeUser('', 'password123')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected removeUser to fail')
    })

    it('should fail if password is empty', () => {
        try {
            logic.removeUser('someUserId', '')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected removeUser to fail')
    })

    it('should fail if user does not exist', () => {
        const userId = new mongoose.Types.ObjectId().toString()

        return logic.removeUser(userId, 'password123')
            .then(() => {
                throw new Error('Expected removeUser to fail')
            })
            .catch(error => {
                expect(error).to.have.property('name', 'NotFoundError')
            })
    })

    it('should fail if password is incorrect', () => {
        const name = 'John Doe'
        const email = 'john.doe@example.com'
        const username = 'johndoe'
        const password = 'password123'
        const passwordRepeat = 'password123'

        return logic.registerUser(name, email, username, password, passwordRepeat)
            .then(() => {
                return User.findOne({ email: email })
                    .then(user => {
                        return logic.removeUser(user._id.toString(), 'wrongPassword')
                            .then(() => {
                                throw new Error('Expected removeUser to fail')
                            })
                            .catch(error => {
                                expect(error).to.have.property('name', 'CredentialsError')
                            })
                    })
            })
    })

    after(() => {
        return mongoose.disconnect()
    })
})
