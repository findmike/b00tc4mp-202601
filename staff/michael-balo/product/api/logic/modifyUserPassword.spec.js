import { expect } from 'chai'
import { logic } from './index.js'
import mongoose from 'mongoose'
import { User } from '../data/index.js'

describe('modifyUserPassword', () => {
    before(() => {
        return mongoose.connect('mongodb://127.0.0.1:27017/test')
    })

    beforeEach(() => {
        return User.deleteMany({})
    })

    it('should modify the password of an existing user', () => {
        const name = 'John Doe'
        const email = 'john.doe@example.com'
        const username = 'johndoe'
        const password = 'password123'
        const passwordRepeat = 'password123'

        const newPassword = 'newPassword123'
        const newPasswordRepeat = 'newPassword123'

        return logic.registerUser(name, email, username, password, passwordRepeat)
            .then(() => {
                return User.findOne({ email: email })
                    .then(user => {
                        return logic.modifyUserPassword(
                            user._id.toString(),
                            password,
                            newPassword,
                            newPasswordRepeat
                        )
                            .then(() => {
                                return logic.authenticateUser(username, newPassword)
                                    .then(userId => {
                                        expect(userId.toString()).to.equal(user._id.toString())
                                    })
                            })
                    })
            })
    })

    it('should fail if userId is empty', () => {
        try {
            logic.modifyUserPassword('', 'password123', 'newPassword123', 'newPassword123')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected modifyUserPassword to fail')
    })

    it('should fail if password is empty', () => {
        try {
            logic.modifyUserPassword('someUserId', '', 'newPassword123', 'newPassword123')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected modifyUserPassword to fail')
    })

    it('should fail if newPassword is empty', () => {
        try {
            logic.modifyUserPassword('someUserId', 'password123', '', 'newPassword123')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected modifyUserPassword to fail')
    })

    it('should fail if newPasswordRepeat is empty', () => {
        try {
            logic.modifyUserPassword('someUserId', 'password123', 'newPassword123', '')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected modifyUserPassword to fail')
    })

    it('should fail if new passwords do not match', () => {
        try {
            logic.modifyUserPassword('someUserId', 'password123', 'newPassword123', 'differentPassword')
        } catch (error) {
            expect(error).to.have.property('name', 'ValidationError')
            return
        }
        throw new Error('Expected modifyUserPassword to fail')
    })

    it('should fail if user does not exist', () => {
        const userId = new mongoose.Types.ObjectId().toString()

        return logic.modifyUserPassword(userId, 'password123', 'newPassword123', 'newPassword123')
            .then(() => {
                throw new Error('Expected modifyUserPassword to fail')
            })
            .catch(error => {
                expect(error).to.have.property('name', 'NotFoundError')
            })
    })

    it('should fail if current password is incorrect', () => {
        const name = 'John Doe'
        const email = 'john.doe@example.com'
        const username = 'johndoe'
        const password = 'password123'
        const passwordRepeat = 'password123'

        return logic.registerUser(name, email, username, password, passwordRepeat)
            .then(() => {
                return User.findOne({ email: email })
                    .then(user => {
                        return logic.modifyUserPassword(
                            user._id.toString(),
                            'wrongPassword',
                            'newPassword123',
                            'newPassword123'
                        )
                            .then(() => {
                                throw new Error('Expected modifyUserPassword to fail')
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